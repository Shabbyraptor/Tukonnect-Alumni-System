import React from 'react';

const ProfilePicture = ({ 
  user, 
  size = 'md', 
  className = '', 
  showBorder = false,
  showOnlineStatus = false 
}) => {
  // Size configurations
  const sizeConfig = {
    xs: { size: '24px', fontSize: '10px' },
    sm: { size: '32px', fontSize: '12px' },
    md: { size: '40px', fontSize: '14px' },
    lg: { size: '60px', fontSize: '18px' },
    xl: { size: '80px', fontSize: '24px' },
    xxl: { size: '120px', fontSize: '36px' }
  };

  const config = sizeConfig[size] || sizeConfig.md;
  
  // Get user initials
  const getInitials = (user) => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    } else if (user?.first_name) {
      return user.first_name[0].toUpperCase();
    } else if (user?.username) {
      return user.username[0].toUpperCase();
    }
    return 'U';
  };

  // Get background color based on user data
  const getBackgroundColor = (user) => {
    if (!user) return '#6c757d';
    
    const name = user.first_name || user.username || 'User';
    const colors = [
      '#007bff', '#28a745', '#dc3545', '#ffc107', '#17a2b8',
      '#6f42c1', '#e83e8c', '#fd7e14', '#20c997', '#6c757d'
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  const initials = getInitials(user);
  const backgroundColor = getBackgroundColor(user);
  const profilePictureUrl = user?.profile_picture_url;

  const containerStyle = {
    width: config.size,
    height: config.size,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: config.fontSize,
    fontWeight: 'bold',
    color: 'white',
    backgroundColor: profilePictureUrl ? 'transparent' : backgroundColor,
    backgroundImage: profilePictureUrl ? `url(${profilePictureUrl})` : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    border: showBorder ? '2px solid #dee2e6' : 'none',
    position: 'relative'
  };

  return (
    <div 
      className={`profile-picture ${className}`}
      style={containerStyle}
      title={user?.full_name || user?.username || 'User'}
    >
      {!profilePictureUrl && (
        <span style={{ fontSize: config.fontSize, fontWeight: 'bold' }}>
          {initials}
        </span>
      )}
      
      {showOnlineStatus && (
        <div 
          className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
          style={{ 
            width: '12px', 
            height: '12px',
            transform: 'translate(25%, 25%)'
          }}
        />
      )}
    </div>
  );
};

export default ProfilePicture;
