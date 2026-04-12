import React, { createContext, useContext } from 'react';

export const AuthContext = createContext({
    onLogout: () => {}
});

export const useAuth = () => useContext(AuthContext);
