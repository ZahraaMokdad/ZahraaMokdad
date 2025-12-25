import { useLoaderData, Form, redirect } from "react-router";
import { getDB } from "~/db/getDB";


export async function loader() {
  const db = await getDB();
  const employees = await db.all('SELECT id, full_name FROM employees');
  return { employees };
}

import type { ActionFunction } from "react-router";

export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();
  const employee_id = formData.get("employee_id"); // <select /> input with name="employee_id"
  const start_time = formData.get("start_time");
  const end_time = formData.get("end_time");
  const summary = formData.get("summary");


  // Validating that end_time is after start_time
  if (new Date(end_time as string) <= new Date(start_time as string)) {
    throw new Error("End time must be after start time.");
  }

  const db = await getDB();
  const result = await db.run(
    'INSERT INTO timesheets (employee_id, start_time, end_time, summary) VALUES (?, ?, ?, ?)',
    [employee_id, start_time, end_time, summary]
  );

  return redirect(`/timesheets/${result.lastID}`);
}

export default function NewTimesheetPage() {
  const { employees } = useLoaderData() as { employees: any[] }; // Used to create a select input
  return (
    <div style={{padding:"10px"}}>

      <h1>Create New Timesheet</h1>

      <Form method="post" encType="multipart/form-data" style={{ gap:"20px"}}>
        <div style={{display: "flex", flexDirection: "column"}}>
          {/* Use employees to create a select input */}
          <label htmlFor="employee_id" style={{marginBottom: "10px"}}>Employee</label>
          <select name="employee_id" id="employee_id" required
                  style={{ padding: "10px", fontSize: "16px", width: "50%", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px" }}>
            <option value="">Select Employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}> {employee.full_name} </option>
            ))}
          </select>
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="start_time" style={{marginBottom:"10px"}}>Start Time</label>
          <input type="datetime-local" name="start_time" id="start_time" required 
          style={{ padding: "10px", fontSize: "16px", width: "50%", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px" }}/>
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="end_time" style={{marginBottom:"10px"}}>End Time</label>
          <input type="datetime-local" name="end_time" id="end_time" required
          style={{ padding: "10px", fontSize: "16px", width: "50%", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="summary" style={{marginBottom:"10px"}}>Summary</label>
          <textarea name="summary" id="summary" rows={4} required
          style={{ padding: "10px", fontSize: "16px", width: "50%", borderRadius: "4px", border: "1px solid #ccc", marginBottom:"20px" }}></textarea>
        </div>

        <div>
          <button type="submit" style={{padding:"10px", fontSize: "15px", marginBottom:"20px"}}>Create Timesheet</button>
        </div>

      </Form>
      
      <div style={{display:"flex", gap: "10px", listStyle:"none", padding:0}}>
            <a href="/timesheets">
              <button style={{padding:"10px",  fontSize: "16px"}}>Timesheets</button>
           </a>
           <a href="/employees">
             <button style={{padding:"10px",  fontSize: "16px"}}>Employees</button>
           </a>
      </div>

    </div>
  );
}
