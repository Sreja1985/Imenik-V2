import React from "react";
import { useEffect, useMemo, useState } from "react";
import { BsFillAwardFill, BsTrashFill, BsGeoAltFill } from "react-icons/bs";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Pie,
  PieChart,
  LabelList,
} from "recharts";
import DashbordCard from "../../components/Shared/DashbordCard";
import { RoutesEnum } from "../../routsEnum";
import { useNumber } from "../../hooks/useNumber";
import { useLocationContext } from "../../context/location.context";
import { useHeadquarterContext } from "../../context/headquarter.context";
import { useDepartmentContext } from "../../context/department.context";

function getDepartmentColor(id: string) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) | 0;
  }
  return `hsl(${Math.abs(hash) % 360}, 64%, 52%)`;
}

function Dashbord() {
  const { number, deletedCounter, vipCounter, localityCounter } = useNumber();
  const { location } = useLocationContext();
  const { headquarter } = useHeadquarterContext();
  const { department } = useDepartmentContext();
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [selectedHeadquarterId, setSelectedHeadquarterId] = useState("");
  const [hasChosenLocation, setHasChosenLocation] = useState(false);

  useEffect(() => {
    setSelectedLocationId((currentId) => {
      if (
        hasChosenLocation &&
        location.some((item) => item.id === currentId)
      ) {
        return currentId;
      }

      const locationWithNumbers = location.find((locality) =>
        number.some(
          (item) =>
            item.id_locality === locality.id && !item.to_delete
        )
      );
      return locationWithNumbers?.id ?? location[0]?.id ?? "";
    });
  }, [hasChosenLocation, location, number]);

  const headquartersChartData = useMemo(() => {
    const headquartersById = new Map(
      headquarter.map((item) => [item.id, item])
    );
    const counts = new Map<
      string,
      { id: string; name: string; color: string; count: number }
    >();

    number.forEach((item) => {
      if (item.id_locality !== selectedLocationId || item.to_delete) return;

      const headquartersId = String(item.id_headquarters);
      const headquartersItem = headquartersById.get(headquartersId);
      const existing = counts.get(headquartersId);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(headquartersId, {
          id: headquartersId,
          name:
            headquartersItem?.headquarters_name ??
            item.headquarters_name ??
            "Nepoznato sjedište",
          color: headquartersItem?.headquarters_color || "#64748b",
          count: 1,
        });
      }
    });

    return Array.from(counts.values());
  }, [headquarter, number, selectedLocationId]);

  useEffect(() => {
    setSelectedHeadquarterId((currentId) =>
      headquartersChartData.some((item) => item.id === currentId)
        ? currentId
        : headquartersChartData[0]?.id ?? ""
    );
  }, [headquartersChartData]);

  const selectedHeadquarter = headquartersChartData.find(
    (item) => item.id === selectedHeadquarterId
  );

  const departmentChartData = useMemo(() => {
    if (!selectedHeadquarterId || !selectedLocationId) return [];

    const counts = new Map<string, number>();
    number.forEach((item) => {
      if (
        item.id_locality === selectedLocationId &&
        item.id_headquarters === selectedHeadquarterId &&
        !item.to_delete
      ) {
        const departmentId = String(item.id_departments);
        counts.set(departmentId, (counts.get(departmentId) ?? 0) + 1);
      }
    });

    return department
      .filter(
        (item) =>
          item.id_locality === selectedLocationId &&
          item.id_headquarters === selectedHeadquarterId
      )
      .map((item) => ({
        id: item.id,
        name: item.department_name,
        count: counts.get(item.id) ?? 0,
        color: getDepartmentColor(item.id),
      }));
  }, [department, number, selectedHeadquarterId, selectedLocationId]);

  const handleHeadquarterSliceClick = (_entry: unknown, index: number) => {
    const selected = headquartersChartData[index];
    if (selected) setSelectedHeadquarterId(selected.id);
  };

  return (
    <main className="main-container">
      <div className="main-title">
        <h3>DASHBOARD</h3>
      </div>

      <div className="main-cards">
        {localityCounter.map((locality, index) => (
          <DashbordCard
            key={index}
            title={locality.locality_name?.toUpperCase()}
            counter={locality.number_count?.toString()}
            color={locality.locality_color}
            icon={<BsGeoAltFill className="card_icon" />}
          />
        ))}
        <DashbordCard
          title="VIP"
          counter={vipCounter?.toString() ?? "0"}
          color="#ff6d00"
          icon={<BsFillAwardFill className="card_icon" />}
        />
        <DashbordCard
          title="IZBRISANO"
          counter={deletedCounter?.toString() ?? "0"}
          color="#d50000"
          icon={<BsTrashFill className="card_icon" />}
          linkTo={RoutesEnum.ADMIN_DELETED_NUMBERS_URL}
        />

        {/** *
        <div className="card">
          <div className="card-inner">
            <h3>IZBRISANO</h3>
            <BsTrashFill className="card_icon" />
          </div>
          <h1>42</h1>
        </div>
      */}
      </div>

      <section className="dashboard-charts">
        <article className="dashboard-chart-card">
          <div className="dashboard-chart-header">
            <div>
              <h4 className="dashboard-chart-title">Brojevi po sjedištu</h4>
              <p className="dashboard-chart-description">
                Udio brojeva na odabranom lokalitetu
              </p>
            </div>
            <label className="dashboard-location-select">
              <span>Lokalitet</span>
              <select
                value={selectedLocationId}
                onChange={(event) => {
                  setSelectedLocationId(event.target.value);
                  setHasChosenLocation(true);
                }}
                aria-label="Odaberi lokalitet"
              >
                {location.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.locality_name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {headquartersChartData.length > 0 ? (
            <div className="dashboard-chart-canvas">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={headquartersChartData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius="48%"
                    outerRadius="72%"
                    paddingAngle={3}
                    onClick={handleHeadquarterSliceClick}
                  >
                    {headquartersChartData.map((item) => (
                      <Cell
                        key={item.id}
                        fill={item.color}
                        stroke={item.id === selectedHeadquarterId ? "#1d2634" : "#fff"}
                        strokeWidth={item.id === selectedHeadquarterId ? 2 : 1}
                        cursor="pointer"
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, "Brojeva"]} />
                  <Legend verticalAlign="bottom" height={40} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="dashboard-chart-empty">
              Nema brojeva za odabrani lokalitet.
            </p>
          )}
        </article>

        <article className="dashboard-chart-card">
          <div className="dashboard-chart-header">
            <div>
              <h4 className="dashboard-chart-title">Brojevi po odjelima</h4>
              <p className="dashboard-chart-description">
                {selectedHeadquarter
                  ? `${selectedHeadquarter.name} · ${
                      location.find((item) => item.id === selectedLocationId)
                        ?.locality_name ?? ""
                    }`
                  : "Odaberite sjedište na kružnom grafikonu."}
              </p>
            </div>
          </div>

          {selectedHeadquarter && departmentChartData.length > 0 ? (
            <div className="dashboard-chart-canvas">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentChartData}
                  margin={{ top: 20, right: 12, left: 0, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={65}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(value) => [value, "Brojeva"]} />
                  <Bar dataKey="count" name="Brojevi" radius={[5, 5, 0, 0]}>
                    {departmentChartData.map((item) => (
                      <Cell key={item.id} fill={item.color} />
                    ))}
                    <LabelList dataKey="count" position="top" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="dashboard-chart-empty">
              {selectedHeadquarter
                ? "Odabrano sjedište nema odjela na ovom lokalitetu."
                : "Odaberite sjedište na kružnom grafikonu."}
            </p>
          )}
        </article>
      </section>
    </main>
  );
}

export default Dashbord;
