import dotenv from 'dotenv';
dotenv.config();
import app from './srcApp';        // ensure this path matches your project file name
const port = process.env.PORT || 3000;
console.log('Starting server - using app from ./srcApp');
app.listen(port, () => console.log(`Server running on ${port}`));
