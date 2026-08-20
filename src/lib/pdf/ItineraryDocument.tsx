import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { GeneratedItinerary } from "@/lib/types";
import { DURATION_MAP } from "@/lib/itinerary/duration";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#F7F1E6",
    color: "#1C1915",
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
    fontFamily: "Times-Roman",
    fontSize: 11,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: "uppercase",
    color: "#6B5344",
    marginBottom: 8,
  },
  coverTitle: {
    fontFamily: "Times-Bold",
    fontSize: 28,
    lineHeight: 1.15,
    color: "#1F3A2E",
    marginBottom: 6,
  },
  guest: {
    fontFamily: "Times-Italic",
    fontSize: 14,
    color: "#3D2C22",
    marginBottom: 28,
  },
  rule: {
    height: 1,
    backgroundColor: "#C45C26",
    width: 72,
    marginBottom: 24,
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  metaCard: {
    width: "47%",
    backgroundColor: "#EFE6D6",
    padding: 12,
  },
  metaLabel: {
    fontSize: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: "#6B5344",
    marginBottom: 4,
  },
  metaValue: {
    fontFamily: "Times-Bold",
    fontSize: 12,
  },
  note: {
    fontSize: 10,
    color: "#4A4038",
    lineHeight: 1.45,
  },
  dayBlock: {
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#D7CBB8",
  },
  dayHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  dayTitle: {
    fontFamily: "Times-Bold",
    fontSize: 13,
    color: "#1F3A2E",
  },
  dayDate: {
    fontSize: 10,
    color: "#6B5344",
  },
  slot: {
    marginBottom: 6,
  },
  period: {
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#C45C26",
    marginBottom: 2,
  },
  activity: {
    fontSize: 12,
  },
  tag: {
    fontSize: 9,
    color: "#6B5344",
  },
  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#1F3A2E",
  },
  total: {
    fontFamily: "Times-Bold",
    fontSize: 14,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    fontSize: 8,
    color: "#6B5344",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

function inr(amount: number) {
  return `INR ${amount.toLocaleString("en-IN")}`;
}

function formatLongDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function tripStyleLabel(itinerary: GeneratedItinerary) {
  const style =
    itinerary.request.travelStyle.charAt(0).toUpperCase() +
    itinerary.request.travelStyle.slice(1);
  const type =
    itinerary.request.tripType.charAt(0).toUpperCase() +
    itinerary.request.tripType.slice(1);
  return `${style} · ${type}`;
}

export function ItineraryDocument({ itinerary }: { itinerary: GeneratedItinerary }) {
  const dates = itinerary.request.flexibleDates
    ? "Flexible dates"
    : itinerary.request.departureDate
      ? `${formatLongDate(itinerary.request.departureDate)} onward`
      : "Flexible dates";

  return (
    <Document
      title={`Deyor itinerary — ${itinerary.destination.name}`}
      author="Deyor"
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>Deyor · Community-led travel</Text>
        <Text style={styles.coverTitle}>{itinerary.destination.name}</Text>
        <Text style={styles.guest}>Prepared for {itinerary.request.contact.name}</Text>
        <View style={styles.rule} />
        <View style={styles.metaGrid}>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Duration</Text>
            <Text style={styles.metaValue}>
              {DURATION_MAP[itinerary.request.duration].label}
            </Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Dates</Text>
            <Text style={styles.metaValue}>{dates}</Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Party</Text>
            <Text style={styles.metaValue}>
              {itinerary.request.travelers} travelers · {itinerary.request.rooms} rooms
            </Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Trip shape</Text>
            <Text style={styles.metaValue}>{tripStyleLabel(itinerary)}</Text>
          </View>
        </View>
        <Text style={styles.note}>
          {itinerary.destination.tagline}. Days are paced around{" "}
          {itinerary.request.interests.join(", ")} — with a few complementary
          experiences so the week does not repeat the same two stops.
        </Text>
        <View style={styles.footer} fixed>
          <Text>Deyor itinerary estimate</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>Day by day</Text>
        <Text style={styles.coverTitle}>Your rhythm</Text>
        <View style={styles.rule} />
        {itinerary.days.map((day) => (
          <View key={day.day} style={styles.dayBlock} wrap={false}>
            <View style={styles.dayHead}>
              <Text style={styles.dayTitle}>Day {day.day}</Text>
              <Text style={styles.dayDate}>
                {day.date ? formatLongDate(day.date) : "Date flexible"}
              </Text>
            </View>
            {day.slots.map((slot) => (
              <View key={`${day.day}-${slot.period}`} style={styles.slot}>
                <Text style={styles.period}>{slot.period}</Text>
                <Text style={styles.activity}>{slot.activity.name}</Text>
                <Text style={styles.tag}>
                  {slot.activity.interest}
                  {slot.preferred ? " · matched to your interests" : " · complementary"}
                </Text>
              </View>
            ))}
          </View>
        ))}
        <View style={styles.footer} fixed>
          <Text>Not a booking confirmation</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>Investment</Text>
        <Text style={styles.coverTitle}>Estimated cost</Text>
        <View style={styles.rule} />
        <View style={styles.costRow}>
          <Text>
            Stay · {itinerary.cost.nights} nights × INR{" "}
            {itinerary.destination.pricePerNight.toLocaleString("en-IN")}
          </Text>
          <Text>{inr(itinerary.cost.lodging)}</Text>
        </View>
        <View style={styles.costRow}>
          <Text>Experiences · priced per scheduled activity</Text>
          <Text>{inr(itinerary.cost.activities)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.total}>Estimated total</Text>
          <Text style={styles.total}>{inr(itinerary.cost.total)}</Text>
        </View>
        <Text style={[styles.note, { marginTop: 24 }]}>
          This is a planning estimate, not a booking confirmation. Lodging is a
          per-night guide for the destination; activity costs are flat estimates
          charged each time they appear on the itinerary. Final quotes depend on
          season, room category, and availability.
        </Text>
        <View style={styles.footer} fixed>
          <Text>Prepared for {itinerary.request.contact.name}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
