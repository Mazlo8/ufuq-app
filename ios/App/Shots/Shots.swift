import CoreText
import SwiftUI
import WidgetKit
import XCTest

// Runs أُفُق on a simulated iPhone, takes pictures and waits for a real prayer notification.
final class Shots: XCTestCase {
    let app = XCUIApplication()
    let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    func snap(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name
        a.lifetime = .keepAlways
        add(a)
    }

    func testPrayerNotification() throws {
        let env = ProcessInfo.processInfo.environment
        let prayer = try XCTUnwrap(env["PRAYER"]), clock = try XCTUnwrap(env["CLOCK"])
        app.launch()
        for (i, label) in ["Allow While Using App", "Allow"].enumerated() {
            let button = home.buttons[label]
            XCTAssertTrue(button.waitForExistence(timeout: 40), "question \(label) did not appear")
            snap("\(i + 1)-question")
            button.tap()
        }
        sleep(4)
        snap("3-app")
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format: "label CONTAINS %@", prayer)).firstMatch.exists)
        // the first line must start below the clock and battery
        let top = app.staticTexts.containing(NSPredicate(format: "label CONTAINS %@", "معاينة خاصة")).firstMatch
        XCTAssertTrue(top.exists)
        XCTAssertGreaterThan(top.frame.minY, 44)
        let after = app.buttons["بعد الصلاة"]
        if after.exists { after.tap(); sleep(1); snap("4-counter") }
        XCUIDevice.shared.press(.home)
        let banner = home.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@ AND label CONTAINS %@", prayer, clock)).firstMatch
        XCTAssertTrue(banner.waitForExistence(timeout: 540), "no notification for \(prayer) \(clock)")
        snap("5-notification")
    }

    // The widget exactly as its code draws it (not placed on a home screen)
    @MainActor func testWidgetPicture() throws {
        let font = try XCTUnwrap(Bundle(for: Shots.self).url(forResource: "NotoKufiArabic", withExtension: "ttf"))
        CTFontManagerRegisterFontsForURL(font as CFURL, .process, nil)
        XCTAssertNotNil(UIFont(name: "NotoKufiArabic-Regular", size: 15))
        let p = Prayer(name: "الفجر", at: Date().addingTimeInterval(4 * 3600 + 720).timeIntervalSince1970 * 1000, clock: "٦:١٠ ص")
        for (name, entry) in [("6-widget", Entry(date: Date(), next: p)), ("7-widget-no-city", Entry(date: Date(), next: nil))] {
            let r = ImageRenderer(content: UfuqView(entry: entry).padding().frame(width: 170, height: 170).background(sky).clipShape(RoundedRectangle(cornerRadius: 24)))
            r.scale = 3
            let a = XCTAttachment(image: try XCTUnwrap(r.uiImage))
            a.name = name
            a.lifetime = .keepAlways
            add(a)
        }
    }
}
