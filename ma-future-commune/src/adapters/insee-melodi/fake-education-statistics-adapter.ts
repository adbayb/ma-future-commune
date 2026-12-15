import { EducationStatistics } from "../../hexagon";
import type { EducationStatisticsPort } from "../../hexagon";
import { FakeCityDataLookupAdapter } from "../city-data-lookup/fake-city-data-lookup-adapter";

const SAMPLE: Readonly<Record<string, EducationStatistics>> = {
	"44109": new EducationStatistics({
		baccalaureate: 52_000,
		higherEducation: 120_000,
		noDiploma: 38_000,
		secondary: 45_000,
		year: 2021,
	}),
	"56260": new EducationStatistics({
		baccalaureate: 9000,
		higherEducation: 15_000,
		noDiploma: 8000,
		secondary: 10_000,
		year: 2021,
	}),
	"74010": new EducationStatistics({
		baccalaureate: 20_000,
		higherEducation: 42_000,
		noDiploma: 15_000,
		secondary: 25_000,
		year: 2021,
	}),
	"78646": new EducationStatistics({
		baccalaureate: 12_000,
		higherEducation: 34_000,
		noDiploma: 8000,
		secondary: 10_000,
		year: 2021,
	}),
};

/** Demo data of education statistics, served in place of INSEE Melodi. */
export class FakeEducationStatisticsAdapter
	extends FakeCityDataLookupAdapter<EducationStatistics>
	implements EducationStatisticsPort
{
	public constructor() {
		super(SAMPLE);
	}
}
