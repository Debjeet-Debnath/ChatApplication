import React, { useEffect, useRef } from 'react';
import Message from './Message';
import '../styles/MessageList.scss';

const MessageList = ({ messages, currentUser }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="message-list-empty">
          <div className="empty-icon">💬</div>
          <div className="empty-text">No messages yet</div>
          <div className="empty-subtext">Start a conversation by sending a message!</div>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map(message => (
        <Message 
          key={message.id} 
          message={message} 
          isCurrentUser={message.sender === currentUser}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;