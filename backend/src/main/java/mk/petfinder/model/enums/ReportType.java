package mk.petfinder.model.enums;

/** LOST = изгубено, FOUND = пронајдено */
public enum ReportType {
    LOST, FOUND;

    public ReportType opposite() {
        return this == LOST ? FOUND : LOST;
    }
}
