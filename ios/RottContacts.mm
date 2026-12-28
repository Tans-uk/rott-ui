#import "RottContacts.h"

#import <Contacts/Contacts.h>
#import <ContactsUI/ContactsUI.h>
#import <React/RCTInvalidating.h>
#import <React/RCTUtils.h>
#import <atomic>

@interface RottContacts () <RCTInvalidating, CNContactPickerDelegate>
@end

/**
 * Opens the system's contact picker and gives the text of the number the user picks. The picker runs
 * in a process of its own and hands over only what was picked, so no permission is needed.
 */
@implementation RottContacts {
  // The open call. It is taken out before it is answered, so a call settles once.
  RCTPromiseResolveBlock _resolve;
  RCTPromiseRejectBlock _reject;
  // The picker of that call. UIKit holds it while it opens and while it is on screen, so this is nil
  // once it has closed, or when UIKit did not show it at all.
  __weak CNContactPickerViewController *_picker;
  // Opening can take seconds, and until its end the picker is in no window.
  BOOL _pickerAppeared;
  // The one field that is also used off the main thread. See invalidate.
  std::atomic<bool> _invalidated;
}

RCT_EXPORT_MODULE()

// Created on the JavaScript thread, and React Native calls its methods on a queue of its own. All work
// goes to the main thread, where UIKit calls the delegate too, so the fields need no lock.
+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (void)pickPhoneNumber:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(dispatch_get_main_queue(), ^{
    [self openPickerWithResolve:resolve reject:reject];
  });
}

- (void)openPickerWithResolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  if (_invalidated) {
    resolve(NSNull.null);
    return;
  }

  if (_resolve) {
    if ([self isPickerOpen]) {
      // A second press. The first call keeps its result.
      resolve(NSNull.null);
      return;
    }
    // The picker is gone without an answer, for example because the screen below it was closed.
    [self settleWithNumber:NSNull.null];
  }

  UIViewController *presenter = RCTPresentedViewController();
  if (!presenter) {
    reject(@"E_CONTACTS_UNAVAILABLE", @"There is no view controller to open the contacts from.", nil);
    return;
  }

  CNContactPickerViewController *picker = [CNContactPickerViewController new];
  picker.delegate = self;
  picker.displayedPropertyKeys = @[ CNContactPhoneNumbersKey ];
  picker.predicateForEnablingContact = [NSPredicate predicateWithFormat:@"phoneNumbers.@count > 0"];
  // A contact with one number is picked at once. With more, its card opens to choose from.
  picker.predicateForSelectionOfContact = [NSPredicate predicateWithFormat:@"phoneNumbers.@count == 1"];

  _resolve = resolve;
  _reject = reject;
  _picker = picker;
  _pickerAppeared = NO;

  __weak RottContacts *weakSelf = self;
  __weak CNContactPickerViewController *weakPicker = picker;
  [presenter presentViewController:picker
                          animated:YES
                        completion:^{
                          [weakSelf pickerDidAppear:weakPicker];
                        }];
}

- (void)pickerDidAppear:(CNContactPickerViewController *)picker
{
  if (picker == _picker) {
    _pickerAppeared = YES;
  }
}

- (BOOL)isPickerOpen
{
  CNContactPickerViewController *picker = _picker;
  return picker && (!_pickerAppeared || picker.viewIfLoaded.window);
}

/**
 * Answers the open call, if there is one: with the text of the picked number, or with NSNull when
 * nothing was picked. nil means that the picked entry has no number to read, which is an error.
 */
- (void)settleWithNumber:(id)number
{
  RCTPromiseResolveBlock resolve = _resolve;
  RCTPromiseRejectBlock reject = _reject;
  _resolve = nil;
  _reject = nil;
  _picker = nil;
  if (!resolve) {
    return;
  }

  if (number) {
    resolve(number);
  } else {
    reject(@"E_CONTACTS_READ", @"The picked entry has no number.", nil);
  }
}

// The JavaScript thread waits until this returns, so it must not wait for the main thread. The flag
// is set at once: a call that is still on its way to the main thread opens no picker any more.
- (void)invalidate
{
  _invalidated = true;
  dispatch_async(dispatch_get_main_queue(), ^{
    [self->_picker dismissViewControllerAnimated:YES completion:nil];
    [self settleWithNumber:NSNull.null];
  });
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeRottContactsSpecJSI>(params);
}

#pragma mark - CNContactPickerDelegate

// Each one compares the picker, so that a late answer of an earlier picker does not settle this call.

- (void)contactPicker:(CNContactPickerViewController *)picker didSelectContact:(CNContact *)contact
{
  if (picker == _picker) {
    [self settleWithNumber:contact.phoneNumbers.firstObject.value.stringValue];
  }
}

- (void)contactPicker:(CNContactPickerViewController *)picker
    didSelectContactProperty:(CNContactProperty *)contactProperty
{
  if (picker == _picker) {
    CNPhoneNumber *phoneNumber = contactProperty.value;
    [self settleWithNumber:phoneNumber.stringValue];
  }
}

// Called for the cancel button, for swiping the sheet down and for a tap beside the sheet.
- (void)contactPickerDidCancel:(CNContactPickerViewController *)picker
{
  if (picker == _picker) {
    [self settleWithNumber:NSNull.null];
  }
}

@end
