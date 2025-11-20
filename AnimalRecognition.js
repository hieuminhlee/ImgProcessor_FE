import React, { useState } from 'react';
import { ArrowLeft, Upload, Download, PlayCircle, AlertCircle } from 'react-feather';
import axios from 'axios';
import '../css/AnimalRecognition.css'; // Đảm bảo bạn đã tạo file css cùng thư mục

const AnimalRecognition = ({ onBack }) => {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null); // Lưu file gốc
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Xử lý khi chọn file
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Kiểm tra định dạng file
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert("Vui lòng chọn file ảnh hợp lệ (JPG, PNG, WEBP)");
        return;
      }

      // Kiểm tra kích thước file (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert("Kích thước file quá lớn! Vui lòng chọn ảnh dưới 10MB");
        return;
      }

      setImageFile(file);
      
      // Hiển thị preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setResult(null);
        setError("");
      };
      reader.readAsDataURL(file);
    }
  };

  // Gọi API nhận diện động vật
  const handleAnalyze = async () => {
    if (!image || !imageFile) {
      alert("Vui lòng chọn ảnh trước!");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // Chuyển file thành base64
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      
      reader.onload = async () => {
        const base64String = reader.result;
        
        // Lấy file type (jpg, png, ...)
        const fileType = imageFile.type.split('/')[1];

        // Tạo payload gửi tới server
        const payload = {
          username: "WebUser",
          image: base64String,
          file_type: fileType
        };

        try {
          // GỌI API GIỐNG MẪU
          const hostname = "http://127.0.0.1:5000/";
          const response = await axios.post(
            hostname + "/api/animal_recognition",
            payload
          );

          const data = response.data;

          // Thành công
          setResult({
            label: data.result_label,
            labelEng: data.label_eng,
            confidence: data.confidence,
            processTime: data.process_time
          });

        } catch (fetchError) {
          console.error("API Error:", fetchError);
          
          // Xử lý lỗi từ server
          if (fetchError.response) {
            setError(fetchError.response.data.error || "Có lỗi xảy ra khi nhận diện");
          } else {
            setError("Không thể kết nối tới server. Vui lòng kiểm tra server đang chạy!");
          }
        } finally {
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setError("Không thể đọc file ảnh");
        setLoading(false);
      };

    } catch (err) {
      console.error("Error:", err);
      setError("Đã xảy ra lỗi. Vui lòng thử lại!");
      setLoading(false);
    }
  };

  // Download ảnh
  const handleDownload = () => {
    if (image) {
      const link = document.createElement('a');
      link.href = image;
      // SỬA LỖI TẠI ĐÂY: Thay thế result?.labelEng bằng (result && result.labelEng)
      const labelName = (result && result.labelEng) ? result.labelEng : 'image';
      link.download = `animal_result_${labelName}.png`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="App">
       {/* HEADER */}
       <header className="App-header">
            <button onClick={onBack} className="back-btn-header">
                <ArrowLeft size={18} /> Home
            </button>
            <h1 className="App-title">Animal Recognition</h1>
       </header>

      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
        
        {/* === CONTROL BAR (TEXT TRÁI - NÚT PHẢI) === */}
        <div className="control-bar">
            {/* Text nằm bên trái */}
            <h2 className="welcome-text">
              Nhận Diện Động Vật
            </h2>

            {/* Nút nằm bên phải */}
            <label className="custom-file-upload">
              <Upload size={20} /> 
              &nbsp; Upload Image
              <input type="file" hidden onChange={handleFileChange} accept="image/*"/>
            </label>
        </div>

        {/* === NÚT ANALYZE === */}
        <div style={{marginBottom: '30px'}}>
             <button 
                className="action-btn" 
                style={{backgroundColor: '#28a745'}} 
                onClick={handleAnalyze} 
                disabled={loading || !image}
            >
              {loading ? (
                  <React.Fragment>
                      <div className="spinner"></div> Đang phân tích...
                  </React.Fragment>
              ) : (
                  <React.Fragment> 
                      <PlayCircle size={20} /> &nbsp; Analyze Animal 
                  </React.Fragment>
              )}
            </button>
        </div>

        {/* KHUNG HIỂN THỊ ẢNH */}
        <div className="image-container">
           {image ? (
               <img src={image} alt="Analyze" style={{maxWidth: '100%', maxHeight: '400px', objectFit: 'contain'}} />
           ) : (
               <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#999'}}>
                  <Upload size={40} style={{marginBottom: '10px', opacity: 0.5}}/>
                  <span>No image selected</span>
               </div>
           )}
        </div>

        {/* KẾT QUẢ THÀNH CÔNG */}
        {result && (
            <div className="result-box">
                <div style={{fontSize: '1.4rem', marginBottom: '10px'}}>
                    🎯 <strong>{result.label}</strong> ({result.labelEng})
                </div>
                <div style={{fontSize: '1rem', opacity: 0.9}}>
                    📊 Độ tin cậy: <strong>{result.confidence}%</strong>
                </div>
                <div style={{fontSize: '0.9rem', marginTop: '8px', opacity: 0.8}}>
                    ⏱️ Thời gian xử lý: {result.processTime}
                </div>
            </div>
        )}

        {/* HIỂN THỊ LỖI */}
        {error && (
            <div className="error-box">
                <AlertCircle size={24} />
                <span>{error}</span>
            </div>
        )}

        {/* NÚT DOWNLOAD */}
        {image && (
          <div style={{textAlign: 'center', marginTop: '30px'}}>
            <button 
                className="action-btn"
                style={{backgroundColor: '#007bff'}}
                onClick={handleDownload}
            >
                <Download size={20} /> &nbsp; Download Image
            </button>
          </div>
        )}

      </div> 
    </div>
  );
};

export default AnimalRecognition;