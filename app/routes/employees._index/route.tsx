import { useLoaderData } from "react-router"
import { getDB } from "~/db/getDB"
import { useState } from "react";

export async function loader() {
  const db = await getDB()
  const employees = await db.all("SELECT * FROM employees;")

  return { employees }
}

export default function EmployeesPage() {
  const { employees } = useLoaderData() as { employees: any[] };

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("full_name");
  const [page, setPage] = useState(1);

  const pageSize = 5;

  /* Search */
  const filteredEmployees = employees.filter((employee) =>
    employee.full_name.toLowerCase().includes(search.toLowerCase())
  );

  /* Sort */
  const sortedEmployees = filteredEmployees.sort((a, b) => {
    if (sort === "salary") {
      return b.salary - a.salary;
    }
    return a.full_name.localeCompare(b.full_name);
  });

  /* Pagination */
  const totalPages = Math.ceil(sortedEmployees.length / pageSize);
  const employeesToShow = sortedEmployees.slice(
    (page - 1) * pageSize,
    page * pageSize
  );
  
  return (
    <div style={{padding:"10px"}}>
      <h1>Employees</h1>
      
      <div style={{display: "flex", gap: "10px", marginBottom: "20px"}}>
        <input
          type="text" placeholder="Search employee" value={search} onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{padding:"7px", width:"220px", fontSize: "14px"}}
        />

        <select value={sort} onChange={(e) => setSort(e.target.value)}
          style={{padding:"7px", fontSize: "14px"}}>
          <option value="full_name">Sort by Name</option>
          <option value="salary">Sort by Salary</option>
        </select>
      </div>

      <table border={1} cellPadding={8} style={{width: "100%", borderCollapse: "collapse", marginBottom:"20px"}}>
        <thead style={{backgroundColor : "#f2f2f2"}}>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Job Title</th>
            <th>Department</th>
            <th>Salary</th>
          </tr>
        </thead>
        <tbody style={{textAlign:"center"}}>
          {employeesToShow.map((employee) => (
            <tr key={employee.id}>
              <td>
                <a href={`/employees/${employee.id}`}>{employee.full_name}</a>
              </td>
              <td>{employee.email}</td>
              <td>{employee.job_title}</td>
              <td>{employee.department}</td>
              <td>${employee.salary}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{display: "flex", justifyContent:"space-between", gap: "10px", marginBottom:"20px"}}>
        <button disabled = {page === 1} onClick={() => setPage(page - 1)} style={{marginRight:"10px"}}>
          Previous
        </button>
        
        <span> Page {page} of {totalPages} </span>
        
        <button disabled={page === totalPages} onClick={() => setPage(page + 1)} style={{marginLeft:"10px"}}>
          Next
        </button>
      </div>

      <div style={{display:"flex", gap: "10px", listStyle:"none", padding:0}}>
            <a href="/employees/new">
              <button style={{padding:"10px",  fontSize: "16px"}}>New Employee</button>
            </a>
            <a href="/timesheets">
              <button style={{padding:"10px",  fontSize: "16px"}}>Timesheets</button>
            </a>
            
      </div>
    </div>
  )
}
