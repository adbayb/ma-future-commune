/**
 * Climate normals of the Météo-France weather station nearest to the commune. They describe the
 * station, not the commune: relief, coast, and altitude differences make them coarse when the
 * station is far (see `stationDistanceKm`) or at another altitude.
 */
export type Climate = {
	/** Mean annual rainfall in millimetres, over `period`. */
	readonly annualRainfallMm: number;
	/** Mean annual number of days with a minimum temperature of 0 °C or less, if measured. */
	readonly frostDaysPerYear: number | undefined;
	/** Mean annual number of days with a maximum temperature of 30 °C or more, if measured. */
	readonly hotDaysPerYear: number | undefined;
	/** Mean annual temperature in °C, over `period`. */
	readonly meanTemperatureCelsius: number;
	/** Years the temperature and rainfall statistics cover, e.g. `1991-2020` (varies by station). */
	readonly period: string;
	/** Altitude of the temperature and rainfall station, in metres. */
	readonly stationAltitudeM: number | undefined;
	/** Distance in km between the commune center and the temperature and rainfall station. */
	readonly stationDistanceKm: number;
	readonly stationName: string;
	/**
	 * Mean annual sunshine duration in hours, from the nearest station that measures it (about 5 %
	 * of stations do), or `undefined` when none is within reach.
	 */
	readonly sunshineHoursPerYear: number | undefined;
	/** Distance in km between the commune center and the station measuring the sunshine. */
	readonly sunshineStationDistanceKm: number | undefined;
};
