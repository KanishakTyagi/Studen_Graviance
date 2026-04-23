# Start MongoDB (assumes it is installed locally and running as a service, if not, they might need to start it)
Write-Host "Starting Backend Server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npx nodemon server.js"

Write-Host "Starting Frontend Server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "Both servers are starting in new windows. Ensure you have a local MongoDB instance running on mongodb://127.0.0.1:27017"
