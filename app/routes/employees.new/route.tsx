import { Form, redirect, type ActionFunction } from "react-router";
import { getDB } from "~/db/getDB";

const minimum_wage = 30000; //minimum wage constant

export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();
  const full_name = formData.get("full_name");
  const email = formData.get("email");
  const phone_number = formData.get("phone_number");
  const date_of_birth = formData.get("date_of_birth");
  const job_title = formData.get("job_title");
  const department = formData.get("department");
  const salary = Number(formData.get("salary"));
  const start_date = formData.get("start_date");
  const end_date = formData.get("end_date");
  const employee_photo = formData.get("employee_photo");
  const id_file = formData.get("id_file");

  // Age Validation
  const bdate = new Date(date_of_birth as string);
  const age= new Date().getFullYear() - bdate.getFullYear();
  if (age < 18) {
    throw new Error("Employee must be at least 18 years old.");
  }

  // Phone number validation
  const phoneRegex = /^\d{3}-\d{3}-\d{4}$/;
  if (!phoneRegex.test(phone_number as string)) {
    throw new Error("Phone number must be in the format XXX-XXX-XXXX.");
  }

  // Salary Validation
  if (Number(salary) < minimum_wage) {
    throw new Error(`Salary must be at least ${minimum_wage}.`);
  }
  
  // ID Upload Validation
  if (!id_file || (id_file instanceof File && id_file.size === 0)) {
    throw new Error("ID file is required.");
  }

  const db = await getDB();
  const result = await db.run(
    'INSERT INTO employees (full_name, email, phone_number, date_of_birth, job_title, department, salary, start_date, end_date, employee_photo, id_file) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [full_name, email, phone_number, date_of_birth, job_title, department, salary, start_date, end_date, employee_photo instanceof File ? employee_photo.name : "", id_file instanceof File ? id_file.name : ""]
  );

  return redirect(`/employees/${result.lastID}`);
}

export default function NewEmployeePage() {
  return (
    <div style={{padding:"10px"}}>

      <h1>Create New Employee</h1>

      <Form method="post" encType="multipart/form-data"  style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap:"20px", marginBottom: "20px"}}>
        
        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="full_name" style={{marginBottom:"10px"}}>Full Name</label>
          <input type="text" name="full_name" id="full_name" required
          style={{ padding: "11px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="email" style={{marginBottom:"10px"}}>Email</label>
          <input type="email" name="email" id="email" required
          style={{ padding: "11px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="phone_number" style={{marginBottom:"10px"}}>Phone Number</label>
          <input type="text" name="phone_number" id="phone_number" required
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="date_of_birth" style={{marginBottom:"10px"}}>Date of Birth</label>
          <input type="date" name="date_of_birth" id="date_of_birth" required
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>


        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="job_title" style={{marginBottom:"10px"}}>Job Title</label>
          <input type="text" name="job_title" id="job_title" required
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}> 
          <label htmlFor="department" style={{marginBottom:"10px"}}>Department</label>
          <input type="text" name="department" id="department" required
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="salary" style={{marginBottom:"10px"}}>Salary</label>
          <input type="number" name="salary" id="salary" required
          style={{ padding: "11px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="start_date" style={{marginBottom:"10px"}}>Start Date</label>
          <input type="date" name="start_date" id="start_date" required
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="end_date" style={{marginBottom:"10px"}}>End Date</label>
          <input type="date" name="end_date" id="end_date"
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>


        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="employee_photo" style={{marginBottom:"10px"}}>Employee Photo</label>
          <input type="file" name="employee_photo" id="employee_photo" accept="image/*"
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>

        <div style={{display: "flex", flexDirection:"column"}}>
          <label htmlFor="id_file" style={{marginBottom:"10px"}}>ID File</label>
          <input type="file" name="id_file" id="id_file" accept=".pdf,.jpg,.png"
          style={{ padding: "10px", fontSize: "16px", width: "98%", borderRadius: "4px", border: "1px solid #ccc" }} />
        </div>
         
        <div style={{gridColumn:"span 2"}}> 
          <button type="submit" style={{padding:"10px", fontSize: "15px"}}>Create Employee</button>
        </div>

      </Form>

      <div style={{display:"flex", gap: "10px", listStyle:"none", padding:0}}>
            <a href="/employees">
              <button style={{padding:"10px",  fontSize: "16px"}}>Employees</button>
            </a>
            <a href="/timesheets">
              <button style={{padding:"10px",  fontSize: "16px"}}>Timesheets</button>
            </a>
            
      </div>

    </div>
  );
}
