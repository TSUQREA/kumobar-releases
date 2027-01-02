# Updated with scripts/release/update-cask.sh using the final stapled DMG.
cask "kumobar" do
  version "0.3.0,6"
  sha256 "1f019be7941fb667e9508bb00449bbd8387ec01b3c13ae07fae7480e8f9e7d1c"

  url "https://github.com/TSUQREA/kumobar-releases/releases/download/v#{version.csv.first}/KumoBar-#{version.csv.first}-#{version.csv.second}.dmg"
  name "KumoBar"
  desc "Manage and preview menu bar items"
  homepage "https://github.com/TSUQREA/kumobar-releases"

  depends_on arch: :arm64
  depends_on macos: :golden_gate # macOS 27 or later

  app "KumoBar.app"

  zap trash: [
    "~/Library/Application Support/KumoBar",
    "~/Library/Preferences/com.tenpia.kumobar.plist",
  ]

  caveats "Use Restore All and quit KumoBar before uninstalling or running zap."
end
