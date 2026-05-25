import AppKit
import Foundation

final class HandlerDelegate: NSObject, NSApplicationDelegate {
    func application(_ application: NSApplication, open urls: [URL]) {
        for url in urls {
            handle(url: url)
        }
        NSApp.terminate(nil)
    }

    private func handle(url: URL) {
        let text = url.absoluteString
        if text.hasPrefix("dock-terminal:") {
            guard let path = Self.path(from: text, scheme: "dock-terminal") else { return }
            runOpen(arguments: ["-a", "Terminal", "file://\(path)"])
        } else if text.hasPrefix("dock-finder:") {
            guard let path = Self.path(from: text, scheme: "dock-finder") else { return }
            runOpen(arguments: ["-a", "Finder", path])
        }
    }

    private func runOpen(arguments: [String]) {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/open")
        process.arguments = arguments
        do {
            try process.run()
            process.waitUntilExit()
        } catch {
            NSLog("DockTerminalHandler open error: %@", error.localizedDescription)
        }
    }

    static func path(from urlText: String, scheme: String) -> String? {
        let legacy = "\(scheme)://open/"
        let double = "\(scheme)://"
        let single = "\(scheme):/"
        let remainder: Substring
        if urlText.hasPrefix(legacy) {
            remainder = urlText.dropFirst(legacy.count)
        } else if urlText.hasPrefix(double) {
            remainder = urlText.dropFirst(double.count)
        } else if urlText.hasPrefix(single) {
            remainder = urlText.dropFirst(single.count)
        } else {
            return nil
        }
        var normalized = String(remainder)
        while normalized.hasPrefix("//") {
            normalized = String(normalized.dropFirst())
        }
        if !normalized.hasPrefix("/") {
            normalized = "/\(normalized)"
        }
        return normalized.isEmpty ? "/" : normalized
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let delegate = HandlerDelegate()
app.delegate = delegate
app.run()
