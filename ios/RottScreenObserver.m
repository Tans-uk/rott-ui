#import "RottScreenObserver.h"

#import <React/RCTUtils.h>
#import <UIKit/UIKit.h>
#import <os/lock.h>

static NSDictionary<NSString *, id> *RottNotDuoState(void)
{
  return @{@"isDuo" : @NO, @"statusReserve" : @0};
}

// The number, because SDKs before 27.1 have no __IPHONE_27_1.
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100

/**
 * While the window moves between the two screens, UIKit reports a mix of old and new values for
 * about 35 ms. A change counts as settled when nothing was reported for this long.
 */
static const NSTimeInterval RottSettleTime = 0.05;

/** Tolerance for "touches the edge", in points. */
static const CGFloat RottEdgeTolerance = 0.5;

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

/** The height of the active occlusion region in the top corner on the side of the bar. */
API_AVAILABLE(ios(27.1))
static CGFloat RottStatusReserve(RottRegionView *view, NSString *_Nullable edge)
{
  if (!edge) {
    return 0;
  }

  CGFloat reserve = 0;
  for (UIViewReservedRegion *region in view.occlusionRegions) {
    CGRect frame = region.frame;
    BOOL touchesTop = CGRectGetMinY(frame) <= RottEdgeTolerance;
    BOOL touchesSide = [edge isEqualToString:@"left"]
        ? CGRectGetMinX(frame) <= RottEdgeTolerance
        : CGRectGetMaxX(frame) >= CGRectGetWidth(view.bounds) - RottEdgeTolerance;

    if (region.isActive && touchesTop && touchesSide) {
      reserve = MAX(reserve, CGRectGetMaxY(frame));
    }
  }
  return reserve;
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

- (void)start API_AVAILABLE(ios(27.1));
- (void)scheduleUpdate API_AVAILABLE(ios(27.1));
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
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100
  RottRegionView *_view API_AVAILABLE(ios(27.1));
  __weak UIWindowScene *_watchedScene;
#endif
}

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

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100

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
  NSTimeInterval delay = _view.hasSeenRegions ? RottSettleTime : 0;

  [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(update) object:nil];
  [self performSelector:@selector(update) withObject:nil afterDelay:delay inModes:@[ NSRunLoopCommonModes ]];
}

- (void)update
{
  UIWindowScene *scene = [self appScene];
  if (!scene) {
    return;
  }

  _isDuo = _isDuo || RottTraitsAreOfDuo(scene.traitCollection);

  if (!_isDuo) {
    // An ordinary phone gets no view in its window.
    [self watchTraitsOfScene:scene];
    [self storeState:RottNotDuoState()];
    return;
  }

  UIWindow *window = [self appWindowInScene:scene];
  [self attachToWindow:window];

  NSMutableDictionary<NSString *, id> *state = [NSMutableDictionary new];
  NSString *edge = RottSideBarEdge(window ? window.traitCollection : scene.traitCollection);
  state[@"isDuo"] = @YES;
  state[@"sideBarEdge"] = edge;

  if (_view.window && _view.hasSeenRegions) {
    state[@"statusReserve"] = @(RottStatusReserve(_view, edge));
    state[@"fold"] = RottFold(_view);
  } else {
    // Not known yet for this window: keep what was known, instead of reporting zero in between.
    os_unfair_lock_lock(&_lock);
    state[@"statusReserve"] = _state[@"statusReserve"] ?: @0;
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
