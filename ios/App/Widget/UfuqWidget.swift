import SwiftUI
import WidgetKit

struct Prayer: Decodable {
    let name: String
    let at: Double // milliseconds since 1970
    let clock: String
    var date: Date { Date(timeIntervalSince1970: at / 1000) }
}

struct Entry: TimelineEntry {
    let date: Date
    let next: Prayer?
}

struct Provider: TimelineProvider {
    func load() -> [Prayer] {
        guard let text = UserDefaults(suiteName: "group.app.ufuq.azkar")?.string(forKey: "times"),
              let list = try? JSONDecoder().decode([Prayer].self, from: Data(text.utf8)) else { return [] }
        return list
    }
    func entry(at date: Date, _ list: [Prayer]) -> Entry { Entry(date: date, next: list.first { $0.date > date }) }
    func placeholder(in context: Context) -> Entry { entry(at: Date(), load()) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(entry(at: Date(), load())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let now = Date(), list = load()
        // one entry now, then one at each prayer, so the widget moves on by itself
        let dates = [now] + list.map(\.date).filter { $0 > now }.prefix(30)
        completion(Timeline(entries: dates.map { entry(at: $0, list) }, policy: .atEnd))
    }
}

// the app's own font: Apple's puts the tanween of "باقٍ" in the wrong place
func kufi(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font { .custom("NotoKufiArabic-Regular", size: size).weight(weight) }

struct UfuqView: View {
    @Environment(\.widgetFamily) var family
    let entry: Entry
    var small: Bool { family == .accessoryRectangular } // lock screen

    var body: some View {
        Group {
            if let p = entry.next {
                switch family {
                case .accessoryInline:
                    Text("\(p.name) \(p.clock)")
                default:
                    VStack(alignment: .leading, spacing: 0) {
                        Text("باقٍ على \(p.name)").font(kufi(small ? 12 : 15, .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(p.date, style: .timer).font(small ? .system(size: 20, weight: .light) : kufi(32, .light)).monospacedDigit().minimumScaleFactor(0.5).lineLimit(1)
                        Text("الساعة \(p.clock)").font(small ? .footnote : kufi(13)).lineLimit(1).minimumScaleFactor(0.7).opacity(0.85)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                }
            } else {
                Text("اختر مدينتك لعرض مواقيت الصلاة").font(kufi(small ? 12 : 13)).minimumScaleFactor(0.7)
            }
        }
        .foregroundColor(.white)
        .environment(\.layoutDirection, .rightToLeft)
        .environment(\.locale, Locale(identifier: "ar_EG"))
        .background(sky: family)
    }
}

let sky = LinearGradient(colors: [Color(red: 0.012, green: 0.027, blue: 0.106), Color(red: 0.086, green: 0.149, blue: 0.373)], startPoint: .top, endPoint: .bottom)

extension View {
    @ViewBuilder func background(sky family: WidgetFamily) -> some View {
        if #available(iOS 17.0, *) {
            containerBackground(for: .widget) { sky }
        } else if family == .systemSmall || family == .systemMedium {
            padding().background(sky)
        } else {
            self
        }
    }
}

#if !SHOTS
@main
#endif
struct UfuqWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "UfuqWidget", provider: Provider()) { UfuqView(entry: $0) }
            .configurationDisplayName("أُفُق")
            .description("أذكار ومواقيت الصلاة")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
    }
}
