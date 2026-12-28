require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json"), encoding: "UTF-8"))

Pod::Spec.new do |s|
  s.name         = "RottUI"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://github.com/Tans-uk/rott-ui.git", :tag => "v#{s.version}" }

  s.source_files = "ios/*.{h,m,mm}"
  # The headers import generated C++, which Swift in an app could not read.
  s.private_header_files = "ios/*.h"
  # The contact picker.
  s.frameworks = "Contacts", "ContactsUI"
  # The screen observer remembers a setting in NSUserDefaults, which Apple wants declared.
  s.resource_bundles = { "RottUI_privacy" => ["ios/PrivacyInfo.xcprivacy"] }

  install_modules_dependencies(s)
end
