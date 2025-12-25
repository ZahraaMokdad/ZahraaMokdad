import { useLoaderData, Form, redirect, type LoaderFunction, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

export const loader: LoaderFunction = async ({ params }) => {

  const db = await getDB();
  const timesheet = await db.get("SELECT * FROM timesheets WHERE id = ?",[params.timesheetId]);
  const employee = await db.all("SELECT id, full_name FROM employees"); 

  return { timesheet, employee }
};

export const action: ActionFunction = async ({ request, params }) => {
  const formData = await request.formData();
  const employee_id = formData.get("employee_id");
  const start_time = formData.get("start_time");
  const end_time = formData.get("end_time");
  const summary = formData.get("summary");

  // Validating that end_time is after start_time
  if (new Date(end_time as string) <= new Date(start_time as string)) {
    throw new Error("End time must be after start time.");
  } 

  const db = await getDB();
  await db.run(
    `UPDATE timesheets SET employee_id = ?, start_time = ?, end_time = ?, summary = ? WHERE id = ?`,
    [employee_id, start_time, end_time, summary, params.timesheetId]
  );

  return redirect(`/timesheets/${params.timesheetId}`);
}

export default function TimesheetPage() {
  const { timesheet, employee } = useLoaderData() as { timesheet: any, employee: any[] };

  return (
    <div style={{ padding: "10px"}}>
      <h1>Timesheets #{timesheet.id}</h1>
      
      <table border={1} cellPadding={8} style={{width: "100%", borderCollapse: "collapse", marginBottom:"20px"}}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Employee</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Summary</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{textAlign:"center"}}>
            <td>{timesheet.id}</td>
            <td>{employee.find((emp) => emp.id === timesheet.employee_id)?.full_name || "Unknown"}</td>
            <td>{timesheet.start_time}</td>
            <td>{timesheet.end_time}</td>
            <td>{timesheet.summary}</td>
          </tr>
        </tbody>
      </table>

      <h1>Update Timesheets</h1>
      <Form method="post" encType="multipart/form-data" style={{ gap: "20px"}}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label htmlFor="employee_id" style={{marginBottom:"10px"}}>Employee</label>
          <select name="employee_id" defaultValue={timesheet.employee_id} 
          style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px"  }}>
            {employee.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.full_name}</option>
            ))}
          
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <label htmlFor="start_time" style={{marginBottom:"10px"}}>Start Time</label>
          <input type="datetime-local" name="start_time" defaultValue={timesheet.start_time} 
          style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px"  }}/>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <label htmlFor="end_time" style={{marginBottom:"10px"}}>End Time</label>
          <input type="datetime-local" name="end_time" defaultValue={timesheet.end_time}
          style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #ccc" , marginBottom:"20px" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <label htmlFor="summary" style={{marginBottom:"10px"}}>Summary</label>
          <textarea name="summary" defaultValue={timesheet.summary || ""} 
          style={{ padding: "10px", fontSize: "16px", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px" }}></textarea>
        </div>

        <div style={{gridColumn:"span 2"}}>
          <button type="submit" style={{padding:"10px", fontSize: "16px",marginBottom:"20px" }}>Update Timesheet</button>
        </div>

      </Form>

      <div style={{display:"flex", gap: "10px", listStyle:"none", padding:0}}>
            <a href="/timesheets">
              <button style={{padding:"10px",  fontSize: "16px"}}>Timesheets</button>
            </a>
            <a href="/timesheets/new">
              <button style={{padding:"10px",  fontSize: "16px"}}>New Timesheet</button>
            </a>
            <a href="/employees">
              <button style={{padding:"10px",  fontSize: "16px"}}>Employees</button>
            </a>
      </div>
    </div>
  )
}
