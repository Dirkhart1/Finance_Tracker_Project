   In order to run this Finance Tracker program, you would need to have the 
 mysql database, backend, and frontend servers running. The database server 
 (mariadb) needs to be installed and should be running. To run the database 
 server, use the command:
       sudo mysql --port 3307 < create_database.sql
   'sudo' is used within the command because the file 'create_database.sql'
 needs to use SQL commands that require root level privilieges.
 The backend server is a python file called 'app.py' found in the 
 'backend' directory. Run a virtual environment using python and install 
 flask, 'flask_cors', and 'mysql.connector'. run the virtual environment 
 and then run the python file 'app.py'. After that, go to the directory
 'frontend' and run the command:
       npm run dev
   After all of that, copy either ip address outputted after entering the
 second command and paste it on a search bar of any browser. 
