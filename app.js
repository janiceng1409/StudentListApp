const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const app = express();

const storage = multer.diskStorage({
destination: (req, file, cb) => {
cb(null, 'public/images'); // Directory to save uploaded files
},
filename: (req, file, cb) => {
cb(null, file.originalname); 
}
});
const upload = multer({ storage: storage });


// Create MySQL connection 
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'RP738964$',
  database: 'c237_studentlistapp'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// Set up view engine 
app.set('view engine', 'ejs');
//  enable static files 
app.use(express.static('public'));
//enable form processing
app.use(express.urlencoded({ extended: true }));

// Define routes 
// Example: 
// app.get('/', (req, res) => { 
//     connection.query('SELECT * FROM TABLE', (error, results) => { 
//       if (error) throw error; 
//       res.render('index', { results }); // Render HTML page with data 
//     }); 
// });

// Define routes
app.get('/', (req, res) => {
  const sql = 'SELECT * FROM student';

  connection.query(sql, (error, results) => {
    if (error) {
      console.error(error);
      return res.send('Error retrieving students');
    }

    console.log(results); // IMPORTANT DEBUG

    res.render('index', { students: results });
  });
});

app.get('/student/:id', (req, res) => {
  // Extract the student ID from the request parameters
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';
  // Fetch data from MySQL based on the student ID
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving student by ID');
    }
    // Check if any student with the given ID was found
    if (results.length > 0) {
      // Render HTML page with the student data
      if (results[0].dob) {
        results[0].dob = new Date(results[0].dob).toLocaleDateString('en-GB');
      }
      res.render('student', { student: results[0] });
    } else {
      // If no student with the given ID was found
      res.send('Student not found');
    }
  });
});

app.get('/addStudent', (req, res) => {
  res.render('addStudent');
});

app.post('/addStudent', upload.single('image'), (req, res) => {
  console.log(req.body);
  const { name, contact, dob } = req.body;
  let image;
  if (req.file) {
    image = req.file.filename; // Save only the filename
  } else {
    image = null;
  }
  const sql = 'INSERT INTO student (name, contact, dob, image) VALUES (?, ?, ?, ?)';

  connection.query(sql, [name, contact, dob, image], (error, results) => {
    if (error) {
      console.error('Error adding student:', error);
      return res.send('Error adding student');
    }
    res.redirect('/');
  });
});

app.get('/editStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';

  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error retrieving student by ID');
    }

    if (results.length > 0) {
      if (results[0].dob) {
        results[0].dob = results[0].dob.toISOString().split('T')[0];
      }

      res.render('editStudent', { student: results[0] });
    } else {
      res.send('Student not found');
    }
  });
});

app.post('/editStudent/:id', upload.single('image'), (req, res) => {
  const studentId = req.params.id;
  const { name, contact, dob, currentImage } = req.body;
  let image;
  if (req.file) {
    image = req.file.filename; // new upload
  } else {
    image = currentImage; // keep the existing one
  }
  const sql = 'UPDATE student SET name = ?, contact = ?, dob = ?, image = ? WHERE studentId = ?';
  connection.query(sql, [name, contact, dob, image, studentId], (error, results) => {
    if (error) {
      console.error("Error updating student:", error);
      res.send('Error updating student');
    } else {
      res.redirect('/');
    }
  });
});

app.get('/deleteStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'DELETE FROM student WHERE studentId = ?';
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      // Handle any error that occurs during the database operation
      console.error("Error deleting student:", error);
      res.send('Error deleting student');
    } else {
      // Send a success response
      res.redirect('/');
    }
  });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));