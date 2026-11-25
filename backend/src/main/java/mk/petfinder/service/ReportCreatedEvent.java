package mk.petfinder.service;

/** Се објавува по зачувување на нова пријава; по commit се бараат поклопувања. */
public record ReportCreatedEvent(Long reportId) {
}
