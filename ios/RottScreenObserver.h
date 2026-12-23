#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@protocol RottScreenListener <NSObject>

/** Called on the main thread with the new state, once per settled change. */
- (void)screenStateDidChange:(NSDictionary<NSString *, id> *)state;

@end

/**
 * Knows what the system reports about a foldable iPhone: whether this is one, the side of its
 * vertical bar, the height reserved at either end of that bar, and the fold. One for the whole
 * process, so that a reload of JavaScript finds the state at hand.
 *
 * All of this needs iOS 27.1, both as the SDK the app is built with and as the running system.
 * Without either, the state says "not a Duo" and nothing is observed.
 */
@interface RottScreenObserver : NSObject

@property (class, nonatomic, readonly) RottScreenObserver *sharedObserver;

/**
 * The state in the shape of NativeState in src/specs/NativeRottScreen.ts; a null value is left
 * out. Callable from any thread. Until there is a first reading it waits for the main thread to
 * make one.
 */
@property (atomic, readonly) NSDictionary<NSString *, id> *state;

/**
 * Turns the system's vertical bar off for the whole app, or back on. The status area is then
 * horizontal and the window has no strip at its side. Remembered for the next launch, where it
 * applies from the start. Callable from any thread.
 */
- (void)setVerticalBarDisabled:(BOOL)disabled;

/** Listeners are held weakly. Both are callable from any thread. */
- (void)addListener:(id<RottScreenListener>)listener;
- (void)removeListener:(id<RottScreenListener>)listener;

@end

NS_ASSUME_NONNULL_END
