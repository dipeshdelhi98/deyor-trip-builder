import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";
import { ItineraryDocument } from "@/lib/pdf/ItineraryDocument";
import type { GeneratedItinerary } from "@/lib/types";

export async function renderItineraryPdf(itinerary: GeneratedItinerary): Promise<Buffer> {
  const document = createElement(ItineraryDocument, {
    itinerary,
  }) as ReactElement<DocumentProps>;
  return renderToBuffer(document);
}
