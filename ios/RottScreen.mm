#import "RottScreen.h"

#import <React/RCTInvalidating.h>
#import <mutex>

#import "RottScreenObserver.h"

@interface RottScreen () <RCTInvalidating, RottScreenListener>
@end

@implementation RottScreen {
  // The event callback belongs to the JavaScript runtime. Holding this while calling it, and while
  // invalidating, keeps the main thread from calling it after the runtime is gone.
  std::mutex _emitMutex;
  BOOL _invalidated;
}

RCT_EXPORT_MODULE()

// Created on the JavaScript thread; everything that needs the main thread goes there itself.
+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

// React Native calls this once, when JavaScript creates the module. Listening only from here on
// means that no change can arrive before there is a callback to send it with.
- (void)setEventEmitterCallback:(EventEmitterCallbackWrapper *)eventEmitterCallbackWrapper
{
  {
    std::lock_guard<std::mutex> guard(_emitMutex);
    [super setEventEmitterCallback:eventEmitterCallbackWrapper];
  }
  [RottScreenObserver.sharedObserver addListener:self];
}

- (NSDictionary *)getState
{
  return RottScreenObserver.sharedObserver.state;
}

- (void)setVerticalBarDisabled:(BOOL)disabled
{
  [RottScreenObserver.sharedObserver setVerticalBarDisabled:disabled];
}

- (void)screenStateDidChange:(NSDictionary<NSString *, id> *)state
{
  std::lock_guard<std::mutex> guard(_emitMutex);
  if (!_invalidated) {
    [self emitOnScreenChange:state];
  }
}

- (void)invalidate
{
  [RottScreenObserver.sharedObserver removeListener:self];

  std::lock_guard<std::mutex> guard(_emitMutex);
  _invalidated = YES;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeRottScreenSpecJSI>(params);
}

@end
