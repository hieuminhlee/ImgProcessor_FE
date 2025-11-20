// src/ImageView.js

import React, { Component } from 'react';
import Dropzone from 'react-dropzone';
import '../css/ImageView.css'; 

class ImageView extends Component {

  // Hàm helper để lấy tên kỹ thuật dựa trên index
  getTechniqueName = () => {
    const index = this.props.buttonIndexSelected;
    // Cập nhật mảng tên
    const techniqueNames = [
       "Histogram Equalization", // 0
      "Contrast Stretching",  // 1
      "Log Compression",      // 2
      "Reverse Video",        // 3
      "Box Filter",           // 4 (MỚI)
      "Laplacian",            // 5 (MỚI)
      "Image Temperature",    // 6 (MỚI)
      "Edge Detection"        // 7 (MỚI)
    ];
    
    if (index !== null && index >= 0 && index < techniqueNames.length) {
      return techniqueNames[index];
    }
    return "xử lý"; // Tên mặc định
  }

  // Hàm này render Hộp ảnh ĐÃ XỬ LÝ (chỉ khi có ảnh ĐƠN)
  renderProcessedImage = () => {
    
    // Nếu chưa xử lý (ảnh đơn), hoặc nếu đang hiển thị 3 ảnh edge, thì không render
    if (!this.props.processedImageReceived || this.props.edgeDetectionImagesReceived) {
      return null;
    }

    var frameStyle = {
      backgroundColor: this.props.blackFrameOn ? "black" : "white",
      margin: 25,
    }
    const techniqueName = this.getTechniqueName();

    return (
      <div className="image-box"> 
        <div style={frameStyle}>
          <div className="dropzone">
            <img className="selected-image" id='selImgProcessed' src={this.props.processedImageString} alt="Processed"/>
          </div>
        </div>
        <p className="image-caption">
          Ảnh sau khi sử dụng {techniqueName}
        </p>
        <a className="button-download" href={this.props.processedImageString} download="processed-image.png">
          Download
        </a>
      </div>
    );
  }

  // HÀM MỚI: Render 3 ảnh edge detection
  renderEdgeDetectionImages = () => {
    // Chỉ render khi nhận được 3 ảnh
    if (!this.props.edgeDetectionImagesReceived) {
      return null;
    }

    var frameStyle = {
      backgroundColor: this.props.blackFrameOn ? "black" : "white",
      margin: 25,
    }

    // Tạo một mảng chứa thông tin 3 ảnh
    const images = [
      { src: this.props.laplacianEdgeImage, name: "Laplacian Edge", file: "laplacian-edge.png" },
      { src: this.props.sobelEdgeImage, name: "Sobel Edge", file: "sobel-edge.png" },
      { src: this.props.cannyEdgeImage, name: "Canny Edge", file: "canny-edge.png" },
    ];

    // Dùng .map() để tạo 3 component image-box
    return images.map((img, index) => (
      <div className="image-box" key={index}>
        <div style={frameStyle}>
          <div className="dropzone">
            <img className="selected-image" src={img.src} alt={img.name} />
          </div>
        </div>
        
        {/* === ĐÃ SỬA DÒNG NÀY === */}
        <p className="image-caption">Ảnh sau khi sử dụng {img.name}</p>

        <a className="button-download" href={img.src} download={img.file}>
          Download
        </a>
      </div>
    ));
  }


  // Hàm render chính
  render() {
    var frameStyle = {
      backgroundColor: this.props.blackFrameOn ? "black" : "white",
      margin: 25,
    }

    return (
      <div className="image-view">
        
        {/* Hộp 1: Ảnh gốc (Luôn hiển thị) */}
        <div className="image-box">
          <div style={frameStyle}>
            <div className="dropzone">
             <Dropzone
                accept="image/jpeg, image/jpg, image/png"
                onDrop={this.props.onDrop}
                style={{ backgroundColor: "clear" }}
              >
              <img className="selected-image" id='selImgOriginal' src={this.props.currentImageString} alt="None Selected"/>
              </Dropzone>
            </div>
          </div>
          <p className="image-caption">Ảnh ban đầu</p>
        </div>

        
        {/* Hộp 2: Ảnh đã xử lý (nếu là ảnh đơn) */}
        {this.renderProcessedImage()}

        {/* Hộp 3, 4, 5: Ảnh edge detection (nếu có) */}
        {this.renderEdgeDetectionImages()}

      </div> // Hết .image-view
    );
  }
}

export default ImageView;