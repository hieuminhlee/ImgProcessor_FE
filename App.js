import React, { useState } from 'react';
// Import 2 trang con
import ImageEditor from './ImageEditor';
import AnimalRecognition from './AnimalRecognition'; // <-- Import file mới

// Import các icon cho trang chủ
import { Image as ImageIcon, GitHub } from 'react-feather';

// --- CSS CHO TRANG CHỦ (Giữ nguyên) ---
const homeStyles = `
  @import url('https://fonts.googleapis.com/css?family=Raleway');

  body {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    background-color: #f4f4f4;
  }

  .App { text-align: center; min-height: 100vh; display: flex; flex-direction: column; }
  
  .App-header {
    margin: auto;
    height: 100px;
    width: 100%;
    color: #fff;
    background: linear-gradient(-45deg, #440014, #daf0ee, #0c1821, #1b2a41);
    background-size: 400% 400%;
    animation: Gradient 40s ease infinite;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  }
  .App-title { font-size: 2em; font-family: 'Raleway', sans-serif; margin: 0; text-shadow: -1px 0 black, 0 1px black, 1px 0 black, 0 -1px #1b2a41; }

  @keyframes Gradient {
    0% { background-position: 0% 50% }
    50% { background-position: 100% 50% }
    100% { background-position: 0% 50% }
  }

  .container { max-width: 1000px; margin: 0 auto; padding: 20px; flex: 1; }
  
  .home-buttons { display: flex; justify-content: center; gap: 30px; margin-top: 100px; flex-wrap: wrap; }

  .big-btn {
    padding: 30px 50px;
    font-size: 1.5rem;
    border: none;
    border-radius: 15px;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    display: flex; flex-direction: column; align-items: center; gap: 15px;
    width: 250px;
    background: white;
    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    color: #333;
    font-family: 'Raleway', sans-serif;
    font-weight: bold;
  }

  .big-btn:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 25px rgba(0,0,0,0.2);
    background-color: #f9f9f9;
  }
`;

export default function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home', 'editor', 'animal'

  return (
    <React.Fragment>
      {/* TRANG CHỦ */}
      {currentPage === 'home' && (
        <div className="App">
          <style>{homeStyles}</style>
          <header className="App-header">
            <h1 className="App-title">Image Processor</h1>
          </header>
          
          <div className="container">
            <div className="home-buttons">
              <button className="big-btn" onClick={() => setCurrentPage('editor')}>
                <ImageIcon size={60} color="#1b2a41" />
                Edit Image
              </button>
              
              <button className="big-btn" onClick={() => setCurrentPage('animal')}>
                <GitHub size={60} color="#1b2a41" />
                Animal Recognition
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* TRANG EDIT IMAGE (File cũ) */}
      {currentPage === 'editor' && (
        <ImageEditor onBack={() => setCurrentPage('home')} />
      )}
      
      {/* TRANG ANIMAL RECOGNITION (File mới) */}
      {currentPage === 'animal' && (
        <AnimalRecognition onBack={() => setCurrentPage('home')} />
      )}
    </React.Fragment>
  );
}