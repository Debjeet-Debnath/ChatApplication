import React, { useState, useRef } from 'react';
import '../styles/InputArea.scss';

const InputArea = ({ onSendMessage, onTyping, disabled }) => {
  
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastTypingTimeRef = useRef(0);


  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (inputText.trim() && !disabled) {
      onSendMessage({
        type: 'text',
        content: inputText.trim()
      });
      setInputText('');
      
      if (onTyping) {
        onTyping(false);
      }
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    
    if (onTyping) { // ontyping is not true or false it checks whether the function is undefined or null
      const now = Date.now();
      
      // Throttle typing events to avoid spamming
      if (now - lastTypingTimeRef.current > 1000) {
        onTyping(true);
        lastTypingTimeRef.current = now;
      }

    
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
    
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
        typingTimeoutRef.current = null;
      }, 4000);
    }
  };

  const handleFileSelect = (e) => {

    const file = e.target.files[0]; // it has the name, size and type but not the actual data of the file the browser api has the data

    if (file) {
      setSelectedFile(file);
      console.log(selectedFile);
      // Read file and send as data URL
      const reader = new FileReader(); //this browser api has the data of the file object referred
      reader.onload = (event) => {
        onSendMessage({
          type: 'file',
          content: event.target.result, // this is the actual data encoded in dataURL string and can be sent over a network

          fileName: file.name,
          fileSize: formatFileSize(file.size)
        });
        setSelectedFile(null);
      };
      reader.readAsDataURL(file); // this is the async function and it reads the data and it takes time to read the data.
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="input-area">
      <form onSubmit={handleSubmit} className="message-form">
        <div className="input-container">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={disabled ? "Connecting..." : "Type a message..."}
            className="message-input"
            disabled={disabled}
          />
          
          <div className="action-buttons">
            <button
              type="button"
              className="file-button"
              onClick={triggerFileInput}
              disabled={disabled}
              title="Send file"
            >
              📎
            </button>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              disabled={disabled}
            />
            
            <button 
              type="submit" 
              className="send-button"
              disabled={disabled || !inputText.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InputArea;