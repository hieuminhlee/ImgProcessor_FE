// src/ImageProcessor.js

import React, { Component } from 'react';
import ImageView from './ImageView';
import ButtonView from './ButtonView';
import MuiThemeProvider from 'material-ui/styles/MuiThemeProvider';
import getMuiTheme from 'material-ui/styles/getMuiTheme';
import Toggle from 'material-ui/Toggle';
import DefaultImage from '../images/default.jpg';
import axios from 'axios';
import '../css/ImageProcessor.css';
import '../css/ImageEditor.css';

var hostName = "http://127.0.0.1:5000/"

class ImageProcessor extends Component {

  constructor() {
    super()
    this.state = {
      imageUploaded: false,
      imageName: null,
      imageFile: DefaultImage,
      currentImageString: DefaultImage,
      currentImageType: 'jpg',
      
      // State cho 1 ảnh xử lý
      processedImageString: null,
      processedImageReceived: false,

      // State MỚI cho 3 ảnh edge detection
      laplacianEdgeImage: null,
      sobelEdgeImage: null,
      cannyEdgeImage: null,
      edgeDetectionImagesReceived: false, // Cờ báo 3 ảnh đã về

      blackFrameOn: false,
      userPressedButton: false,
      buttonIndexSelected: null,
      processCount: null,
      lastProcessTime: null,
      imageHeight: null,
      imageWidth: null,
    }
  }

  onDrop = files => {
    // (Không thay đổi)
    if (files.length > 0) {
      var file = files[0]
      var fileType = file.type
      fileType = fileType.split('image/').pop()
      this.setState({
        imageUploaded: true,
        imageName: file.name,
        imageFile: file,
        currentImageType: fileType,
      });
      this.prepFile(file);
    }
  }

  onFileChange = event => {
    // (Không thay đổi)
    this.onDrop(event.target.files);
  }

  userDict = () => {
    // (Không thay đổi)
    var dict =
      {
        "curr_user": this.props.username,
        "image_uploaded": this.state.currentImageString,
        "time_stamp": Date.now(),
      }
    return dict
  }

  prepFile = file => {
    // (Không thay đổi)
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      this.setState({
        currentImageString: reader.result
      });
    }
  }

  onFrameToggle = () => {
    // (Không thay đổi)
    this.setState({
      blackFrameOn: !this.state.blackFrameOn,
    });
  }

  onClick = index => {
    // Cập nhật để reset TẤT CẢ các ảnh đã xử lý
    this.setState({
      buttonIndexSelected: index,
      userPressedButton: true,
      processedImageReceived: false,      // Reset ảnh đơn
      edgeDetectionImagesReceived: false, // Reset ảnh 3-trong-1
      processedImageString: null,
      laplacianEdgeImage: null,
      sobelEdgeImage: null,
      cannyEdgeImage: null,
    })
    this.processImage(index)
  }

  // Helper MỚI: Tách base64 string từ response của server
  parseB64Response = (response) => {
    var data = response.data;
    var b64string = data.base64;
    let base64Image = b64string.split('b\'').pop();
    base64Image = base64Image.slice(0, base64Image.length - 3);
    base64Image = "data:image/png;base64," + base64Image;
    
    return {
      image: base64Image,
      time: data.process_time,
      size: data.image_size
    };
  }

  processImage = index => {
    var dict = {
      "username": this.props.username,
      "image": this.state.currentImageString,
      "file_type": this.state.currentImageType,
    }
    
    var requestURL;

    // ----- XỬ LÝ ẢNH ĐƠN (index 0-6) -----
    if (index <= 6) {
      switch (index) {
        case 0: requestURL = hostName + "api/histogram_equalization"; break;
        case 1: requestURL = hostName + "api/contrast_stretching"; break;
        case 2: requestURL = hostName + "api/log_compression"; break;
        case 3: requestURL = hostName + "api/reverse_video"; break;
        case 4: requestURL = hostName + "api/box_filter"; break; // Mới
        case 5: requestURL = hostName + "api/laplacian"; break;  // Mới
        case 6: requestURL = hostName + "api/temperature"; break;// Mới
        default: return;
      }

      axios.post(requestURL, dict).then(response => {
        const parsedData = this.parseB64Response(response);
        
        this.setState({
          processedImageString: parsedData.image, // Ảnh đơn
          processCount: response.data.process_count, // Có thể undefined, không sao
          lastProcessTime: parsedData.time,
          imageHeight: parsedData.size[1],
          imageWidth: parsedData.size[0],
          processedImageReceived: true,       // Báo đã nhận ảnh ĐƠN
          edgeDetectionImagesReceived: false, // KHÔNG phải ảnh 3-trong-1
        });
      });
    } 
    // ----- XỬ LÝ 3 ẢNH (index 7) -----
    else if (index === 7) {
      
      const requestLaplacian = axios.post(hostName + "api/laplacian_edge", dict);
      const requestSobel = axios.post(hostName + "api/sobel_edge", dict);
      const requestCanny = axios.post(hostName + "api/canny_edge", dict);

      // Gọi cả 3 API cùng lúc và đợi tất cả hoàn thành
      axios.all([requestLaplacian, requestSobel, requestCanny]).then(axios.spread((...responses) => {
        
        const laplacianData = this.parseB64Response(responses[0]);
        const sobelData = this.parseB64Response(responses[1]);
        const cannyData = this.parseB64Response(responses[2]);

        // Lấy thông số từ ảnh đầu tiên (Laplacian)
        // Ghép thời gian xử lý của cả 3
        const combinedTime = `(Lap: ${laplacianData.time}, Sobel: ${sobelData.time}, Canny: ${cannyData.time})`;
        
        this.setState({
          // Lưu 3 ảnh mới
          laplacianEdgeImage: laplacianData.image,
          sobelEdgeImage: sobelData.image,
          cannyEdgeImage: cannyData.image,

          // Cập nhật stats
          lastProcessTime: combinedTime,
          imageHeight: laplacianData.size[1],
          imageWidth: laplacianData.size[0],
          processCount: null, // Edge detection không có đếm số lần

          // Cờ báo
          processedImageReceived: false,      // KHÔNG phải ảnh đơn
          edgeDetectionImagesReceived: true,  // Báo đã nhận ảnh 3-trong-1
        });
        
      })).catch(error => {
        console.error("Lỗi khi xử lý edge detection:", error);
        // Có thể set state báo lỗi ở đây
      });
    }
  }

  renderStats = () => {
    if (this.state.userPressedButton) {
      
      // Nếu đang xử lý (chưa nhận được ảnh đơn HOẶC ảnh 3-trong-1)
      if (!this.state.processedImageReceived && !this.state.edgeDetectionImagesReceived) {
         return (
          <div className="stats">
            Image is processing - please be patient!
          </div>
        )
      }
      
      // Đã xử lý xong (hoặc là ảnh đơn, hoặc là 3 ảnh edge)
      // Hiển thị processCount (nếu có)
      if (this.props.username !== "Visitor" && this.state.processCount != null) {
        return (
          <div className="stats">
            The image size has width {this.state.imageWidth} and height {this.state.imageHeight}
            <br />
            You have performed this action {this.state.processCount} times!
            <br />
            The last processing took {this.state.lastProcessTime} to complete
          </div>
        )
      } else {
        // Hiển thị cơ bản (cho Visitor hoặc Edge Detection)
        return (
          <div className="stats">
            The image size has width {this.state.imageWidth} and height {this.state.imageHeight}
            <br />
            The last processing took {this.state.lastProcessTime} to complete
          </div>
        )
      }

    }
  }

  render() {
    return (
      <div className="container">
        <MuiThemeProvider muiTheme={muiTheme}>

          <div className="main-header">
            {/* ... (Phần header không đổi) ... */}
            <p className="basic-text welcome-text"> Welcome {this.props.username}! </p>
            <label htmlFor="file-upload" className="custom-file-upload">
              Upload File
            </label>
            <input id="file-upload" type="file" onChange={this.onFileChange} accept="image/*" />
          </div>

          <div className="toggle">
            {/* ... (Phần toggle không đổi) ... */}
            <Toggle
              label="Black Frame"
              onToggle={this.onFrameToggle}
              labelStyle={{ fontFamily: 'Raleway, sans-serif' }}
            />
          </div>

          <div className="image-container">
            {/* Truyền tất cả các state ảnh xuống cho ImageView */}
            <ImageView
              currentImageString={this.state.currentImageString}
              onDrop={this.onDrop}
              blackFrameOn={this.state.blackFrameOn}
              buttonIndexSelected={this.state.buttonIndexSelected}

              // Props cho ảnh đơn
              processedImageString={this.state.processedImageString}
              processedImageReceived={this.state.processedImageReceived}

              // Props MỚI cho 3 ảnh
              laplacianEdgeImage={this.state.laplacianEdgeImage}
              sobelEdgeImage={this.state.sobelEdgeImage}
              cannyEdgeImage={this.state.cannyEdgeImage}
              edgeDetectionImagesReceived={this.state.edgeDetectionImagesReceived}
            />
          </div>

          {this.renderStats()}

          <ButtonView onClickParentCallback={this.onClick} />
        </MuiThemeProvider>

      </div>
    );
  }
}

const muiTheme = getMuiTheme({
  // (Không thay đổi)
  toggle: {
    thumbOnColor: '#440014',
    trackOnColor: '#daf0ee',
  },
});

export default ImageProcessor;