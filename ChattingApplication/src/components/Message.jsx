import React from 'react';
import '../styles/Message.scss';

const Message = ({ message, isCurrentUser }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={`message ${isCurrentUser ? 'current-user' : 'other-user'}`}>
      {!isCurrentUser && <div className="message-sender">{message.sender}</div>}
      
      {message.type === 'image' ? (
        <img src={message.content} alt="Chat" className="message-image" />
      ) : message.type === 'file' ? (
        <div className="file-message">
          <div className="file-icon">📄</div>
          <div className="file-info">
            <div className="file-name">{message.fileName}</div>
            <div className="file-size">{message.fileSize}</div>
          </div>
          <a href={message.content} download className="download-btn">
            Download
          </a>
        </div>
      ) : (
        <p>{message.content}</p>
      )}
      
      <span className="message-time">
        {formatTime(message.timestamp)}
      </span>
    </div>
  );
};

export default Message;