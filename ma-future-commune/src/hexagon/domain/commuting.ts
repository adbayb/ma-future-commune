import { toPercentage } from "./to-percentage";

/**
 * Home-to-work commuting of the employed residents aged 15 or more (census definition), as head
 * counts. Modes and workplace locations are two independent breakdowns of the same population.
 */
export class Commuting {
	/** Employed residents commuting by car, truck, or van. */
	public readonly car: number;

	/** Employed residents commuting by bicycle. */
	public readonly cycling: number;

	/** Employed residents in total (denominator of every share). */
	public readonly employedResidents: number;

	/** Employed residents not commuting (working at home or without a fixed workplace). */
	public readonly noTransport: number;

	/** Employed residents commuting by public transport. */
	public readonly publicTransport: number;

	/** Employed residents commuting by motorised two-wheeler. */
	public readonly twoWheelers: number;

	/** Employed residents commuting on foot. */
	public readonly walking: number;

	/** Employed residents working in another region, or outside metropolitan France or abroad. */
	public readonly workElsewhere: number;

	/** Employed residents working in the commune of residence. */
	public readonly workInCity: number;

	/** Employed residents working in another commune of the department of residence. */
	public readonly workInDepartment: number;

	/** Employed residents working in another department of the region of residence. */
	public readonly workInRegion: number;

	/** Census year. */
	public readonly year: number;

	public constructor(
		properties: Pick<
			Commuting,
			| "car"
			| "cycling"
			| "employedResidents"
			| "noTransport"
			| "publicTransport"
			| "twoWheelers"
			| "walking"
			| "workElsewhere"
			| "workInCity"
			| "workInDepartment"
			| "workInRegion"
			| "year"
		>,
	) {
		this.car = properties.car;
		this.cycling = properties.cycling;
		this.employedResidents = properties.employedResidents;
		this.noTransport = properties.noTransport;
		this.publicTransport = properties.publicTransport;
		this.twoWheelers = properties.twoWheelers;
		this.walking = properties.walking;
		this.workElsewhere = properties.workElsewhere;
		this.workInCity = properties.workInCity;
		this.workInDepartment = properties.workInDepartment;
		this.workInRegion = properties.workInRegion;
		this.year = properties.year;
	}

	/**
	 * Share of employed residents walking or cycling to work.
	 *
	 * @returns The percentage with one decimal, or `undefined` without employed residents.
	 */
	public getActiveModesShare() {
		return toPercentage(this.walking + this.cycling, this.employedResidents);
	}

	/**
	 * Share of employed residents commuting by car.
	 *
	 * @returns The percentage with one decimal, or `undefined` without employed residents.
	 */
	public getCarShare() {
		return toPercentage(this.car, this.employedResidents);
	}

	/**
	 * Share of employed residents working in their own commune.
	 *
	 * @returns The percentage with one decimal, or `undefined` without employed residents.
	 */
	public getLocalWorkShare() {
		return toPercentage(this.workInCity, this.employedResidents);
	}

	/**
	 * Share of employed residents commuting by public transport.
	 *
	 * @returns The percentage with one decimal, or `undefined` without employed residents.
	 */
	public getPublicTransportShare() {
		return toPercentage(this.publicTransport, this.employedResidents);
	}
}
