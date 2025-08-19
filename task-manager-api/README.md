Project Description
The Task Manager API is a Node.js and Express.js application for managing personal tasks with a simple JSON file as storage. It provides full CRUD operations—create, read, update, and delete tasks—along with search, filter, and statistics features. Data validation is handled using Joi, and unique IDs are generated with UUID. The app uses a single app.js structure, logs requests with Morgan, supports CORS, and reads/writes tasks through Node’s fs/promises. It’s lightweight, easy to set up, and serves as a practical introduction to building RESTful APIs with Express.

Installation instructions
1.Clone the repository 
  cd task-manager-api  
2.Install dependencies
   npm install
3.Run the application
  npm run dev
4.Access the API
   http://localhost:3000

 API endpoint documentation
 1.GET / 
   Returns welcome message.
 2.GET /api/tasks
   List all tasks. Supports filters: status, priority, search.
 3.GET /api/tasks/:id
   Get a task by ID.
 4.POST /api/tasks
   Create a new task. Requires title. Optional: description, status, priority
 5.PUT /api/tasks/:id
   Update task fields partially
 6.DELETE /api/tasks/:id
   Delete task by ID.
 7.GET /api/tasks/stats
   Get task counts by status and priority.

 Example requests and responses 
 1. GET /api/tasks
   Request: http://localhost:3000/api/tasks
   Response:{
    "count": 3,
    "data": [
        {
            "id": 2,
            "title": "Read REST best practices",
            "description": "Review MDN HTTP methods and status codes",
            "status": "in-progress",
            "priority": "medium",
            "createdAt": "2025-01-15T10:30:00Z",
            "updatedAt": "2025-01-15T10:30:00Z"
        },
        {
            "id": 3,
            "title": "Refactor code & add docs",
            "description": "Write README and clean comments",
            "status": "completed",
            "priority": "low",
            "createdAt": "2025-01-15T10:30:00Z",
            "updatedAt": "2025-01-15T10:30:00Z"
        },
        {
            "id": "4a44a80b-590a-4acc-a32a-617c3fa0e039",
            "title": "node.js Learning",
            "description": "Master node.js fundemantals",
            "priority": "high",
            "status": "pending",
            "createdAt": "2025-08-13T04:10:42.179Z",
            "updatedAt": "2025-08-13T04:10:42.179Z"
        }
    ]
}
 2. POST /api/tasks
   Request:http://localhost:3000/api/tasks
   Body to row json :
   {
    "title": "node.js Learning",
    "description": "Master node.js fundemantals",
    "priority": "high"
   }
   Response: 
   {
    "id": "22790217-31aa-4c1b-8e14-d1ab1e70eb5f",
    "title": "node.js Learning",
    "description": "Master node.js fundemantals",
    "priority": "high",
    "status": "pending",
    "createdAt": "2025-08-13T05:31:45.102Z",
    "updatedAt": "2025-08-13T05:31:45.102Z"
    }  

 3. PUT /api/tasks/:id
   Request:http://localhost:3000/api/tasks/1
   Body to row json :
    {
    "status": "completed",
    "description":"updeted description"
    } 
   Response:
 4. DELETE /api/tasks/:id
   Request:http://localhost:3000/api/tasks/1
   Response: Delete id 1 task.json
   
  How to run the application
  npm install
  npm start