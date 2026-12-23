#import "RottScreenObserver.h"

#import <React/RCTUtils.h>
#import <UIKit/UIKit.h>
#import <objc/runtime.h>
#import <os/lock.h>

static NSDictionary<NSString *, id> *RottNotDuoState(void)
{
  return @{@"isDuo" : @NO, @"statusReserve" : @0, @"statusReserveBottom" : @0};
}

// The number, because SDKs before 27.1 have no __IPHONE_27_1.
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100

/**
 * While the window moves, turns or enters Split View, UIKit reports a mix of old and new values. A
 * change counts as settled when nothing was reported for this long. On the simulator the mixes that
 * RottReadingFits cannot recognise were followed by the next report within 20 ms, and passing
 * states of up to 60 ms were seen: this leaves room for a busy main thread.
 */
static const NSTimeInterval RottSettleTime = 0.1;

/**
 * How often a reading that does not fit together is put off by another RottSettleTime before it is
 * sent all the same. The longest such state measured without a new report took 132 ms.
 */
static const NSUInteger RottMaxRechecks = 5;

/** Tolerance for "touches the edge", in points. */
static const CGFloat RottEdgeTolerance = 0.5;

#pragma mark - Vertical bar

/** In NSUserDefaults; there only while the bar is disabled. */
static NSString *const RottVerticalBarDisabledKey = @"RottUIVerticalBarDisabled";

/** Used on the main thread only, where UIKit asks for the behavior. */
static BOOL RottIsVerticalBarDisabled = NO;

API_AVAILABLE(ios(27.1))
static UIVerticalBarBehavior (*RottOriginalBarBehavior)(UIViewController *, SEL) = NULL;

API_AVAILABLE(ios(27.1))
static UIVerticalBarBehavior RottBarBehavior(UIViewController *self, SEL _cmd)
{
  return RottIsVerticalBarDisabled ? UIVerticalBarBehaviorDisabled : RottOriginalBarBehavior(self, _cmd);
}

/**
 * Replaces the getter of UIViewController itself. UIKit asks the root view controller and each
 * presented one, and those belong to the app and to React Native: they inherit this one. A class
 * with a getter of its own keeps its answer. Never undone, only switched by the flag: someone else
 * may have replaced the getter on top of this.
 */
API_AVAILABLE(ios(27.1))
static void RottReplaceBarBehavior(void)
{
  if (RottOriginalBarBehavior) {
    return;
  }

  Method getter = class_getInstanceMethod(UIViewController.class, @selector(preferredVerticalBarBehavior));
  if (!getter) {
    return;
  }

  RottOriginalBarBehavior = (UIVerticalBarBehavior (*)(UIViewController *, SEL))method_getImplementation(getter);
  method_setImplementation(getter, (IMP)RottBarBehavior);
}

/** Has UIKit ask again, for the page of every window and for what is presented over it. */
API_AVAILABLE(ios(27.1))
static void RottUpdateBarConfigurations(void)
{
  for (UIScene *scene in RCTSharedApplication().connectedScenes) {
    if (![scene isKindOfClass:UIWindowScene.class]) {
      continue;
    }
    for (UIWindow *window in ((UIWindowScene *)scene).windows) {
      UIViewController *controller = window.rootViewController;
      while (controller) {
        [controller setNeedsUpdateOfVerticalBarConfiguration];
        controller = controller.presentedViewController;
      }
    }
  }
}

#pragma mark - RottRegionView

/** Fills the window, draws nothing and takes no touches: only a view can read reserved regions. */
API_AVAILABLE(ios(27.1))
@interface RottRegionView : UIView

@property (nonatomic, copy, nullable) void (^onChange)(void);

/** False until the current window reported its first regions, which takes a layout pass or two. */
@property (nonatomic, readonly) BOOL hasSeenRegions;

- (NSArray<UIViewReservedRegion *> *)occlusionRegions;
- (NSArray<UIViewReservedRegion *> *)divisionRegions;

@end

@implementation RottRegionView

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    self.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    self.userInteractionEnabled = NO;
    self.accessibilityElementsHidden = YES;
    self.opaque = NO;

    [self registerForTraitChanges:UITraitCollection.systemTraitsAffectingVerticalBarEdge
                      withHandler:^(RottRegionView *view, UITraitCollection *previous) {
                        [view notify];
                      }];
  }
  return self;
}

- (NSArray<UIViewReservedRegion *> *)occlusionRegions
{
  return [self reservedRegionsOfKind:UIViewReservedRegionKind.occlusionRegionKind
                             options:UIViewReservedRegionQueryOptionsIncludeInactive];
}

- (NSArray<UIViewReservedRegion *> *)divisionRegions
{
  return [self reservedRegionsOfKind:UIViewReservedRegionKind.divisionRegionKind
                             options:UIViewReservedRegionQueryOptionsIncludeInactive];
}

- (void)layoutSubviews
{
  [super layoutSubviews];

  // Both kinds have to be read here, whatever is done with them: that is what makes UIKit call
  // layoutSubviews again when they change.
  NSUInteger count = self.occlusionRegions.count + self.divisionRegions.count;
  [self notify];
  if (count > 0) {
    _hasSeenRegions = YES;
  }
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];

  _hasSeenRegions = NO;
  if (!self.window) {
    [self notify];
  }
}

- (void)notify
{
  if (self.onChange) {
    self.onChange();
  }
}

@end

#pragma mark - Reading

/**
 * The system has no value for "this is a Duo". Closed, it names an edge for a vertical bar in
 * every orientation; open, the window is regular in both directions. No other iPhone does either.
 */
API_AVAILABLE(ios(27.1))
static BOOL RottTraitsAreOfDuo(UITraitCollection *traits)
{
  return traits.userInterfaceIdiom == UIUserInterfaceIdiomPhone &&
      (traits.verticalBarEdge != UIVerticalBarEdgeUnspecified ||
       (traits.horizontalSizeClass == UIUserInterfaceSizeClassRegular &&
        traits.verticalSizeClass == UIUserInterfaceSizeClassRegular));
}

/** The trait follows the writing direction; the strip itself does not change sides. */
API_AVAILABLE(ios(27.1))
static NSString *_Nullable RottSideBarEdge(UITraitCollection *traits)
{
  if (traits.verticalBarEdge == UIVerticalBarEdgeUnspecified) {
    return nil;
  }

  BOOL isLeading = traits.verticalBarEdge == UIVerticalBarEdgeLeading;
  BOOL isRightToLeft = traits.layoutDirection == UITraitEnvironmentLayoutDirectionRightToLeft;

  return isLeading != isRightToLeft ? @"left" : @"right";
}

API_AVAILABLE(ios(27.1))
static BOOL RottTouchesTop(CGRect frame)
{
  return CGRectGetMinY(frame) <= RottEdgeTolerance;
}

API_AVAILABLE(ios(27.1))
static BOOL RottTouchesBottom(CGRect frame, CGRect bounds)
{
  return CGRectGetMaxY(frame) >= CGRectGetHeight(bounds) - RottEdgeTolerance;
}

API_AVAILABLE(ios(27.1))
static BOOL RottTouchesSide(CGRect frame, CGRect bounds, BOOL isLeft)
{
  return isLeft ? CGRectGetMinX(frame) <= RottEdgeTolerance
                : CGRectGetMaxX(frame) >= CGRectGetWidth(bounds) - RottEdgeTolerance;
}

/**
 * The height of the status area at one end of the strip. It is an active occlusion region in the
 * corner; the cameras are occlusion regions too, but touch no edge.
 */
API_AVAILABLE(ios(27.1))
static CGFloat RottStatusReserve(RottRegionView *view, NSString *_Nullable edge, BOOL atBottom)
{
  if (!edge) {
    return 0;
  }

  CGRect bounds = view.bounds;
  BOOL isLeft = [edge isEqualToString:@"left"];
  CGFloat reserve = 0;
  for (UIViewReservedRegion *region in view.occlusionRegions) {
    CGRect frame = region.frame;
    if (!region.isActive || !RottTouchesSide(frame, bounds, isLeft)) {
      continue;
    }
    if (atBottom && RottTouchesBottom(frame, bounds)) {
      reserve = MAX(reserve, CGRectGetHeight(bounds) - CGRectGetMinY(frame));
    } else if (!atBottom && RottTouchesTop(frame)) {
      reserve = MAX(reserve, CGRectGetMaxY(frame));
    }
  }
  return reserve;
}

/**
 * False for a mix of old and new values that no resting posture reports: a view that does not fill
 * its window, a fold that does not run across the window from edge to edge, or a status area that
 * is on the other side than the bar or not as wide as the strip.
 */
API_AVAILABLE(ios(27.1))
static BOOL RottReadingFits(RottRegionView *view, NSString *_Nullable edge)
{
  CGRect bounds = view.bounds;
  if (!CGSizeEqualToSize(bounds.size, view.window.bounds.size)) {
    return NO;
  }

  CGRect allowed = CGRectInset(bounds, -RottEdgeTolerance, -RottEdgeTolerance);
  for (UIViewReservedRegion *region in view.divisionRegions) {
    CGRect fold = region.frame;
    BOOL isAcross = RottTouchesSide(fold, bounds, YES) && RottTouchesSide(fold, bounds, NO);
    BOOL isDown = RottTouchesTop(fold) && RottTouchesBottom(fold, bounds);
    if (!CGRectContainsRect(allowed, fold) || !(isAcross || isDown)) {
      return NO;
    }
  }

  if (!edge) {
    return YES;
  }

  BOOL isLeft = [edge isEqualToString:@"left"];
  UIEdgeInsets insets = view.window.safeAreaInsets;
  CGFloat stripWidth = isLeft ? insets.left : insets.right;
  for (UIViewReservedRegion *region in view.occlusionRegions) {
    CGRect frame = region.frame;
    BOOL isInCorner = (RottTouchesTop(frame) || RottTouchesBottom(frame, bounds)) &&
        (RottTouchesSide(frame, bounds, YES) || RottTouchesSide(frame, bounds, NO));
    if (!region.isActive || !isInCorner) {
      continue;
    }
    if (!RottTouchesSide(frame, bounds, isLeft) ||
        fabs(CGRectGetWidth(frame) - stripWidth) > RottEdgeTolerance) {
      return NO;
    }
  }
  return YES;
}

API_AVAILABLE(ios(27.1))
static NSDictionary<NSString *, id> *_Nullable RottFold(RottRegionView *view)
{
  UIViewReservedRegion *region = view.divisionRegions.firstObject;
  if (!region) {
    return nil;
  }

  return @{
    @"x" : @(CGRectGetMinX(region.frame)),
    @"y" : @(CGRectGetMinY(region.frame)),
    @"width" : @(CGRectGetWidth(region.frame)),
    @"height" : @(CGRectGetHeight(region.frame)),
    @"active" : @(region.isActive),
  };
}

#endif

#pragma mark - RottScreenObserver

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
@interface RottScreenObserver ()

- (void)applyVerticalBarDisabled:(BOOL)disabled API_AVAILABLE(ios(27.1));
- (void)start API_AVAILABLE(ios(27.1));
- (void)scheduleUpdate API_AVAILABLE(ios(27.1));
- (void)updateAfterDelay:(NSTimeInterval)delay API_AVAILABLE(ios(27.1));
- (void)update API_AVAILABLE(ios(27.1));
- (nullable UIWindowScene *)appScene API_AVAILABLE(ios(27.1));
- (nullable UIWindow *)appWindowInScene:(UIWindowScene *)scene API_AVAILABLE(ios(27.1));
- (void)attachToWindow:(nullable UIWindow *)window API_AVAILABLE(ios(27.1));
- (void)watchTraitsOfScene:(UIWindowScene *)scene API_AVAILABLE(ios(27.1));

@end
#endif

@implementation RottScreenObserver {
  os_unfair_lock _lock;
  // Guarded by _lock. Written on the main thread only.
  NSDictionary<NSString *, id> *_state;
  // Guarded by _lock. JavaScript asked before there was a window scene and was told "not a Duo".
  BOOL _answeredWithoutReading;
  // Guarded by _lock.
  NSHashTable<id<RottScreenListener>> *_listeners;

  // The rest is used on the main thread only.
  BOOL _isStarted;
  // Never goes back to NO: it describes the device, not how it is held.
  BOOL _isDuo;
  // Readings put off since the last signal, because they did not fit together.
  NSUInteger _rechecks;
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
  RottRegionView *_view API_AVAILABLE(ios(27.1));
  __weak UIWindowScene *_watchedScene;
#endif
}

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
/**
 * Applies a remembered choice before the app has a view controller, so that the status area does
 * not move while it starts. An app that never turned the bar off is left alone.
 */
+ (void)load
{
  if (@available(iOS 27.1, *)) {
    if ([NSUserDefaults.standardUserDefaults boolForKey:RottVerticalBarDisabledKey]) {
      RottIsVerticalBarDisabled = YES;
      RottReplaceBarBehavior();
    }
  }
}
#endif

+ (RottScreenObserver *)sharedObserver
{
  static RottScreenObserver *observer;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    observer = [RottScreenObserver new];
  });
  return observer;
}

- (instancetype)init
{
  if (self = [super init]) {
    _lock = OS_UNFAIR_LOCK_INIT;
    _listeners = [NSHashTable weakObjectsHashTable];
  }
  return self;
}

- (void)addListener:(id<RottScreenListener>)listener
{
  os_unfair_lock_lock(&_lock);
  [_listeners addObject:listener];
  os_unfair_lock_unlock(&_lock);
}

- (void)removeListener:(id<RottScreenListener>)listener
{
  os_unfair_lock_lock(&_lock);
  [_listeners removeObject:listener];
  os_unfair_lock_unlock(&_lock);
}

- (NSDictionary<NSString *, id> *)state
{
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
  if (@available(iOS 27.1, *)) {
    os_unfair_lock_lock(&_lock);
    NSDictionary<NSString *, id> *state = _state;
    os_unfair_lock_unlock(&_lock);

    if (state) {
      return state;
    }

    // JavaScript needs the answer before it draws anything, so it waits here, as it does for
    // React Native's own window size. The lock is not held meanwhile.
    RCTUnsafeExecuteOnMainQueueSync(^{
      [self start];
    });

    os_unfair_lock_lock(&_lock);
    state = _state;
    _answeredWithoutReading = state == nil;
    os_unfair_lock_unlock(&_lock);

    return state ?: RottNotDuoState();
  }
#endif

  return RottNotDuoState();
}

- (void)setVerticalBarDisabled:(BOOL)disabled
{
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
  if (@available(iOS 27.1, *)) {
    RCTExecuteOnMainQueue(^{
      [self applyVerticalBarDisabled:disabled];
    });
  }
#endif
}

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100

- (void)applyVerticalBarDisabled:(BOOL)disabled
{
  if (disabled == RottIsVerticalBarDisabled) {
    return;
  }

  RottIsVerticalBarDisabled = disabled;
  if (disabled) {
    [NSUserDefaults.standardUserDefaults setBool:YES forKey:RottVerticalBarDisabledKey];
    RottReplaceBarBehavior();
  } else {
    [NSUserDefaults.standardUserDefaults removeObjectForKey:RottVerticalBarDisabledKey];
  }
  RottUpdateBarConfigurations();

  // Before the start nobody was given a state, and storing one here would keep -state from starting.
  if (_isStarted) {
    [self scheduleUpdate];
  }
}

- (void)start
{
  if (!_isStarted) {
    _isStarted = YES;

    // A window or a scene that comes later, or replaces the one in use.
    for (NSNotificationName name in @[ UIWindowDidBecomeKeyNotification, UISceneDidActivateNotification ]) {
      [NSNotificationCenter.defaultCenter addObserver:self
                                             selector:@selector(scheduleUpdate)
                                                 name:name
                                               object:nil];
    }
  }

  [self update];
}

/** Every signal restarts the wait, so a burst of layout passes ends in one update. */
- (void)scheduleUpdate
{
  // Before the first regions there is no earlier screen whose values could be mixed in, and
  // waiting would only delay the first complete state.
  _rechecks = 0;
  [self updateAfterDelay:_view.hasSeenRegions ? RottSettleTime : 0];
}

- (void)updateAfterDelay:(NSTimeInterval)delay
{
  [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(update) object:nil];
  [self performSelector:@selector(update) withObject:nil afterDelay:delay inModes:@[ NSRunLoopCommonModes ]];
}

- (void)update
{
  UIWindowScene *scene = [self appScene];
  if (!scene) {
    return;
  }

  // An iPhone-only app on an iPad has the phone idiom as well, and a window there that is regular in
  // both directions would pass for an open Duo, for good. The model says iPad also then. Not
  // measured on an iPad.
  if (!_isDuo && ![UIDevice.currentDevice.model hasPrefix:@"iPad"]) {
    _isDuo = RottTraitsAreOfDuo(scene.traitCollection);
  }

  if (!_isDuo) {
    // An ordinary phone gets no view in its window.
    [self watchTraitsOfScene:scene];
    [self storeState:RottNotDuoState()];
    return;
  }

  UIWindow *window = [self appWindowInScene:scene];
  [self attachToWindow:window];

  // The trait names an edge also while the bar is disabled. There is no strip then, and nothing
  // is reserved in one.
  BOOL isBarDisabled = RottIsVerticalBarDisabled;
  NSString *edge =
      isBarDisabled ? nil : RottSideBarEdge(window ? window.traitCollection : scene.traitCollection);
  BOOL hasRegions = _view.window && _view.hasSeenRegions;

  if (hasRegions && _rechecks < RottMaxRechecks && !RottReadingFits(_view, edge)) {
    _rechecks += 1;
    [self updateAfterDelay:RottSettleTime];
    return;
  }

  NSMutableDictionary<NSString *, id> *state = [NSMutableDictionary new];
  state[@"isDuo"] = @YES;
  state[@"sideBarEdge"] = edge;

  if (hasRegions) {
    state[@"statusReserve"] = @(RottStatusReserve(_view, edge, NO));
    state[@"statusReserveBottom"] = @(RottStatusReserve(_view, edge, YES));
    state[@"fold"] = RottFold(_view);
  } else {
    // Not known yet for this window: keep what was known, instead of reporting zero in between.
    os_unfair_lock_lock(&_lock);
    state[@"statusReserve"] = isBarDisabled ? @0 : (_state[@"statusReserve"] ?: @0);
    state[@"statusReserveBottom"] = isBarDisabled ? @0 : (_state[@"statusReserveBottom"] ?: @0);
    state[@"fold"] = _state[@"fold"];
    os_unfair_lock_unlock(&_lock);
  }

  [self storeState:state];
}

- (void)storeState:(NSDictionary<NSString *, id> *)state
{
  os_unfair_lock_lock(&_lock);
  // Nil until JavaScript was given a state: the first one is what it is asking for right now.
  NSDictionary<NSString *, id> *known = _state ?: (_answeredWithoutReading ? RottNotDuoState() : nil);
  _state = [state copy];
  NSArray<id<RottScreenListener>> *listeners = _listeners.allObjects;
  os_unfair_lock_unlock(&_lock);

  if (!known || [known isEqualToDictionary:state]) {
    return;
  }
  for (id<RottScreenListener> listener in listeners) {
    [listener screenStateDidChange:state];
  }
}

/** The app's own scene that is most in the foreground; the one in use wins a tie. */
- (nullable UIWindowScene *)appScene
{
  UIWindowScene *best;
  NSInteger bestRank = NSIntegerMax;

  for (UIScene *scene in RCTSharedApplication().connectedScenes) {
    if (![scene isKindOfClass:UIWindowScene.class] ||
        ![scene.session.role isEqualToString:UIWindowSceneSessionRoleApplication]) {
      continue;
    }

    // Active 0, inactive 1, background 2; a scene that is still connecting is -1 and comes last.
    // Its traits are already right, so it is better than none.
    NSInteger state = scene.activationState;
    NSInteger rank = state == UISceneActivationStateUnattached ? NSIntegerMax - 1 : state;
    if (rank < bestRank || (rank == bestRank && scene == _view.window.windowScene)) {
      best = (UIWindowScene *)scene;
      bestRank = rank;
    }
  }
  return best;
}

/** Stays with the window in use while it is there, so an alert's window does not take over. */
- (nullable UIWindow *)appWindowInScene:(UIWindowScene *)scene
{
  UIWindow *current = _view.window;
  if (current && !current.isHidden && current.windowScene == scene) {
    return current;
  }

  UIWindow *keyWindow = scene.keyWindow;
  if (keyWindow && keyWindow.windowLevel == UIWindowLevelNormal) {
    return keyWindow;
  }

  for (UIWindow *window in scene.windows) {
    if (!window.isHidden && window.windowLevel == UIWindowLevelNormal && window.rootViewController) {
      return window;
    }
  }
  return nil;
}

- (void)attachToWindow:(nullable UIWindow *)window
{
  if (!window || _view.window == window) {
    return;
  }

  if (!_view) {
    __weak __typeof(self) weakSelf = self;
    _view = [[RottRegionView alloc] initWithFrame:window.bounds];
    _view.onChange = ^{
      [weakSelf scheduleUpdate];
    };
  }

  // A subview of the window itself, behind the app's own views.
  _view.frame = window.bounds;
  [window insertSubview:_view atIndex:0];
}

/** In case the very first reading was made at a moment that did not look like a Duo. */
- (void)watchTraitsOfScene:(UIWindowScene *)scene
{
  if (_watchedScene == scene) {
    return;
  }
  _watchedScene = scene;

  NSArray<UITrait> *traits = [UITraitCollection.systemTraitsAffectingVerticalBarEdge
      arrayByAddingObjectsFromArray:@[ UITraitHorizontalSizeClass.class, UITraitVerticalSizeClass.class ]];
  __weak __typeof(self) weakSelf = self;
  [scene registerForTraitChanges:traits
                     withHandler:^(id<UITraitEnvironment> environment, UITraitCollection *previous) {
                       [weakSelf scheduleUpdate];
                     }];
}

#endif

@end
