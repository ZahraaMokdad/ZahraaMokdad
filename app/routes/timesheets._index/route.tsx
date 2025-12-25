import { useLoaderData } from "react-router";
import { useEffect, useState } from "react";
import { getDB } from "~/db/getDB";

import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react'
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from '@schedule-x/calendar'
import { createEventsServicePlugin } from '@schedule-x/events-service'
import 'temporal-polyfill/global'
import '@schedule-x/theme-default/dist/index.css'

export async function loader() {
  const db = await getDB();
  const timesheetsAndEmployees = await db.all(
    "SELECT timesheets.*, employees.full_name, employees.id AS employee_id FROM timesheets JOIN employees ON timesheets.employee_id = employees.id"
  );

  const employees = await db.all("SELECT * FROM employees;");

  return { timesheetsAndEmployees, employees };
}

export default function TimesheetsPage() {
  const { timesheetsAndEmployees, employees } = useLoaderData() as { timesheetsAndEmployees: any[], employees: any[] };
  const [view, setView] = useState<"table" | "calendar">("table");
  const [search, setSearch] = useState("");

  // Search by employee name
  const searchedEmployees = timesheetsAndEmployees.filter(timesheets=>
    timesheets.full_name.toLowerCase().includes(search.toLowerCase().trim()));

  const eventsService = useState(() => createEventsServicePlugin())[0];

  const calendar = useCalendarApp({
    views: [createViewDay(), createViewWeek(), createViewMonthGrid(), createViewMonthAgenda()],
    events: timesheetsAndEmployees.map((timesheet) => ({
      id: timesheet.id,
      title: `${timesheet.full_name}: ${timesheet.summary}`,
      start: new Date(timesheet.start_time).toTemporalInstant().toZonedDateTimeISO('UTC'),
      end: new Date(timesheet.end_time).toTemporalInstant().toZonedDateTimeISO('UTC'),
    })),
    plugins: [eventsService],
  });

  useEffect(() => {
    eventsService.getAll();
  }, []);


  return (
    <div style={{padding:"10px"}} >
      <h1>Timesheets</h1>

      <div style={{marginBottom: "20px"}}>
        <button onClick={() => setView("table")} style={{padding:"10px", marginRight:"10px", fontSize: "16px"}}>Table View</button>
        <button onClick={() => setView("calendar")} style={{padding:"10px", fontSize: "16px" , marginRight:"10px"}}>Calendar View</button>
      </div>

      {/* Replace `true` by a variable that is changed when the view buttons are clicked */}
      {view === "table" && (
        <div style={{marginBottom: "20px"}}>
           <input type="text" placeholder="Search employee" value={search} onChange={(e) => setSearch(e.target.value)}
            style={{padding:"7px", width:"220px", fontSize: "14px", marginBottom:"20px"}}/>
      
          <table border={1} cellPadding={8} style={{width: "100%", borderCollapse: "collapse", marginBottom:"20px"}}>
            <thead style={{backgroundColor : "#f2f2f2"}}>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody style={{textAlign:"center"}}>
              {searchedEmployees.map((timesheet: any) => (
                <tr key={timesheet.id}>
                  <td>{timesheet.id}</td>
                  <td><a href={`/timesheets/${timesheet.id}`}>{timesheet.full_name}</a></td>
                  <td>{timesheet.start_time}</td>
                  <td>{timesheet.end_time}</td>
                  <td>{timesheet.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )} 
      {view === "calendar" && (
        <div style={{ height: "100%", width: "100%", marginBottom: "20px" }}>
          <ScheduleXCalendar calendarApp={calendar} />
        </div>
      )}

      <div style={{display:"flex", gap: "10px", listStyle:"none", padding:0}}>
            <a href="/timesheets/new">
              <button style={{padding:"10px",  fontSize: "16px"}}>New Timesheet</button>
            </a>
            <a href="/employees">
              <button style={{padding:"10px",  fontSize: "16px"}}>Employees</button>
            </a>
            
      </div>
    </div>
  );
}
