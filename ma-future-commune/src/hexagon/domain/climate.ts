/**
 * Climate normals of the Météo-France weather station nearest to the commune. They describe the
 * station, not the commune: relief, coast, and altitude differences make them coarse when the
 * station is far (see `stationDistanceKm`) or at another altitude.
 */
export class Climate {
	/** Mean annual rainfall in millimetres, over `period`. */
	public readonly annualRainfallMm: number;

	/** Mean annual number of days with a minimum temperature of 0 °C or less, if measured. */
	public readonly frostDaysPerYear: number | undefined;

	/** Mean annual number of days with a maximum temperature of 30 °C or more, if measured. */
	public readonly hotDaysPerYear: number | undefined;

	/** Mean annual temperature in °C, over `period`. */
	public readonly meanTemperatureCelsius: number;

	/** Years the temperature and rainfall statistics cover, e.g. `1991-2020` (varies by station). */
	public readonly period: string;

	/** Altitude of the temperature and rainfall station, in metres. */
	public readonly stationAltitudeM: number | undefined;

	/** Distance in km between the commune center and the temperature and rainfall station. */
	public readonly stationDistanceKm: number;

	public readonly stationName: string;

	/**
	 * Mean annual sunshine duration in hours, from the nearest station that measures it (about 5 %
	 * of stations do), or `undefined` when none is within reach.
	 */
	public readonly sunshineHoursPerYear: number | undefined;

	/** Distance in km between the commune center and the station measuring the sunshine. */
	public readonly sunshineStationDistanceKm: number | undefined;

	public constructor(
		properties: Pick<
			Climate,
			| "annualRainfallMm"
			| "frostDaysPerYear"
			| "hotDaysPerYear"
			| "meanTemperatureCelsius"
			| "period"
			| "stationAltitudeM"
			| "stationDistanceKm"
			| "stationName"
			| "sunshineHoursPerYear"
			| "sunshineStationDistanceKm"
		>,
	) {
		this.annualRainfallMm = properties.annualRainfallMm;
		this.frostDaysPerYear = properties.frostDaysPerYear;
		this.hotDaysPerYear = properties.hotDaysPerYear;
		this.meanTemperatureCelsius = properties.meanTemperatureCelsius;
		this.period = properties.period;
		this.stationAltitudeM = properties.stationAltitudeM;
		this.stationDistanceKm = properties.stationDistanceKm;
		this.stationName = properties.stationName;
		this.sunshineHoursPerYear = properties.sunshineHoursPerYear;
		this.sunshineStationDistanceKm = properties.sunshineStationDistanceKm;
	}
}
