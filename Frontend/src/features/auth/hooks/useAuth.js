import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { register, login, logout, getMe } from "../services/auth.api";

//creating a custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);
    const {user, setUser, loading, setLoading} = context;

    const handleLogin = async ({ email, password }) => {
    setLoading(true);

    try {
        const data = await login({ email, password });
        setUser(data.user);
        return data;
    } catch (error) {
        console.error(
            "Login failed:",
            error.response?.data || error.message
        );
        throw error;
    } finally {
        setLoading(false);
    }
};

    const handleRegister = async({username, email, password}) => {
        setLoading(true);

        try {
            const data = await register({username, email, password})
            setUser(data.user);
        } catch (error) {
            
        } finally {
            setLoading(false);
        }
        
    }

    const handleLogout = async() => {
        setLoading(true);

        try {
            const data = await logout()
            setUser(null);
        } catch (error) {
            
        } finally {
            setLoading(false);
        }
        
    }

    useEffect(()=>{
        const getAndSetuser = async () => {
            try {
                const data = await getMe();
                setUser(data?.user ?? null);
            } catch (error) {
                if (error.response?.status === 401) {
                    // User is not logged in. This is expected.
                    setUser(null);
                } else {
                    console.error("Failed to fetch user:", error);
                }
            } finally {
                setLoading(false);
            }
        };
        getAndSetuser();
    },[])

    return {user, loading, handleLogin, handleLogout, handleRegister};

}
