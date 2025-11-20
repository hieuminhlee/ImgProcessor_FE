import React, { Component } from 'react';
import ImageProcessor from './ImageProcessor';
import LoginScreen from './LoginScreen';
import axios from 'axios';
import { ArrowLeft } from 'react-feather'; // Icon nút Back
// import '../css/App.css'; // Giữ import này nếu bạn có các CSS khác trong đó, nhưng CSS chính đã được nhúng

var hostName = "http://127.0.0.1:5000/"

// --- CSS BẠN CUNG CẤP ĐƯỢC NHÚNG VÀO ĐÂY ---
const styles = `
  .App {
    text-align: center;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .App-title {
    font-size: 2em;
    font-family: 'Raleway', sans-serif;
    margin: 0px;
    line-height: 100px;
    text-shadow: -1px 0 black, 0 1px black, 1px 0 black, 0 -1px #1b2a41;
  }

  .App-header {
    margin: auto;
    height: 100px;
    width: 100%; /* Đã sửa 100wh thành 100% để tránh lỗi hiển thị */
    color: #fff;
    background: linear-gradient(-45deg, #440014, #daf0ee, #0c1821, #1b2a41);
    background-size: 400% 400%;
    -webkit-animation: Gradient 40s ease infinite;
    -moz-animation: Gradient 40s ease infinite;
    animation: Gradient 40s ease infinite;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative; /* Để đặt nút Back tuyệt đối */
    box-shadow: 0 4px 6px rgba(0,0,0,0.1); /* Thêm box-shadow cho đẹp */
  }

  @-webkit-keyframes Gradient {
    0% { background-position: 0% 50% }
    50% { background-position: 100% 50% }
    100% { background-position: 0% 50% }
  }

  @-moz-keyframes Gradient {
    0% { background-position: 0% 50% }
    50% { background-position: 100% 50% }
    100% { background-position: 0% 50% }
  }

  @keyframes Gradient {
    0% { background-position: 0% 50% }
    50% { background-position: 100% 50% }
    100% { background-position: 0% 50% }
  }
  
  /* Button Back Style */
  .back-btn-header {
    position: absolute;
    left: 20px;
    background: rgba(255,255,255,0.2);
    border: 1px solid rgba(255,255,255,0.5);
    color: white;
    padding: 5px 15px;
    border-radius: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    font-weight: bold;
    transition: all 0.3s;
    z-index: 10; /* Đảm bảo nút nằm trên header gradient */
  }
  .back-btn-header:hover {
    background: rgba(255,255,255,0.4);
  }

  /* Để ImageProcessor và LoginScreen chiếm hết không gian còn lại */
  .App > *:not(header, style) {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
`;

class ImageEditor extends Component {

  constructor(props) { // Thêm props vào constructor
    super(props)
    this.state = {
      // -- THAY ĐỔI NẰM Ở ĐÂY --
      userLoggedIn: false,
      isVisitor: true, // Vào thẳng với tư cách Visitor
      currUser: "Visitor", // Đặt tên user là Visitor
      // -- HẾT THAY ĐỔI --
      usernameWasTaken: false,
      loggedInWithInvalid: false,
    }
  }

  handleChange = event => {
    this.setState({
      currUser: event.target.value
    });
  }

  didPressLogin = event => {
    var requestURL = hostName + "api/user_exists/" + this.state.currUser
    axios.get(requestURL).then( response => { 
      this.setState({
        userLoggedIn: response.data,
        loggedInWithInvalid: !response.data,
      });
    }); 
  }

  didPressNewUser = event => {
    var r1URL = hostName + "api/user_exists/" + this.state.currUser
    axios.get(r1URL).then( response => { 
      if (response.data) {
        this.setState({
          userLoggedIn: false,
          usernameWasTaken: true,
        });
      } else {
        var r2URL = hostName + "api/new_user" 
        var dict = {"username": this.state.currUser}
        axios.post(r2URL, dict).then( response => { 
          this.setState({
            userLoggedIn: true,
          });
        });
      }
    }); 
  }

  didLoginAsVisitor = event => {
    this.setState({
      currUser: "Visitor",
      isVisitor: true,
      userLoggedIn: true, 
    });
  }

  // PHƯƠNG THỨC RENDERCONTENT
  renderContent = () => {
    if (!this.state.userLoggedIn && !this.state.isVisitor) { 
      return (
        <LoginScreen
          textHandler={this.handleChange}
          loginHandler={this.didPressLogin}
          newUserHandler={this.didPressNewUser}
          visitorHandler={this.didLoginAsVisitor}
          showTakenUserLabel={this.state.usernameWasTaken}
          showCreateNewUserLabel={this.state.loggedInWithInvalid}
        />
      )
    } else { // Đã đăng nhập hoặc là khách
      return (
        <ImageProcessor
          username={this.state.currUser}
          isVisitor={this.state.isVisitor}
        />
      ) 
    }
  }

  render() {
    return (
      <div className="App">
        <style>{styles}</style>

        <header className="App-header">
          {this.props.onBack && 
            <button className="back-btn-header" onClick={this.props.onBack}>
              <ArrowLeft size={18} /> Home
            </button>
          }
          
          <h1 className="App-title">Image Processor</h1>
        </header>

        {this.renderContent()} 
      </div>
    );
  }
}

export default ImageEditor;