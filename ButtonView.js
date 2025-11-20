import React, { Component } from 'react';
import RaisedButton from 'material-ui/RaisedButton';

class ButtonView extends Component {

  buttonPressed = tag => {
    this.props.onClickParentCallback(tag)
  }

  render() {
    const style = {
      margin: 12,
    };

    return (
      <div className="button-container">
        {/* Hàng 1 (Giữ nguyên) */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <RaisedButton label="Histogram Equalization" style={style} onClick={() => this.buttonPressed(0)} />
          <RaisedButton label="Contrast Stretching" style={style} onClick={() => this.buttonPressed(1)} />
          <RaisedButton label="Log Compression" style={style} onClick={() => this.buttonPressed(2)} />
          <RaisedButton label="Reverse Video" style={style} onClick={() => this.buttonPressed(3)} />
        </div>

        {/* Hàng 2 (Đã cập nhật) */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <RaisedButton label="Box Filter" style={style} onClick={() => this.buttonPressed(4)} />
          <RaisedButton label="Laplacian" style={style} onClick={() => this.buttonPressed(5)} />
          <RaisedButton label="Image Temperature" style={style} onClick={() => this.buttonPressed(6)} />
          <RaisedButton label="Edge Detection" style={style} onClick={() => this.buttonPressed(7)} />
        </div>
        
        {/* Hàng 3 đã được xóa */}
      </div>
    );
  }
}

export default ButtonView;