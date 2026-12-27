import {useState } from 'react'
import {Link,useNavigate} from 'react-router-dom'
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [error,setError]=useState(null);
    const [submitting,setSubmitting]=useState(false);
    const {login}=useAuth();
    const navigate=useNavigate()

    const handleSubmit=async (e)=>{
        
        e.preventDefault();
        setError(null)
        setSubmitting(true);
        try {
            await login(email,password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || "something went wrong")
        }finally{
            setSubmitting(false)
        }

    }

    return (
        <div className='min-h-screen flex bg-cream text-ink'>

            {/* Left panel code */}
            <div className="hidden lg:flex lg:w-[55%] bg-ink p-16 flex-col justify-between overflow-hidden">
                <div className="flex items-center gap-3 text-cream font-bold text-2xl">
                    <div className="w-10 h-10 bg-lime text-ink rounded-lg flex items-center justify-center">B</div>
                    BoardBuddy
                </div>
                <div>

                    <h1 className="text-7xl font-bold leading-[0.96] tracking-tight text-cream">
                        Plan <span className="text-lime">loud.</span>
                        <br />
                        Ship quiet.
                    </h1>
                    <p className="mt-6 text-xl text-[#b9b5a8] max-w-md">
                        Boards, columns and tasks that move as fast as your team does.
                    </p>
                </div>

                <div className="flex gap-4 items-start">
                    <div className="w-44 bg-lime border-2 border-cream rounded-xl p-4 rotate-[-4deg] shadow-[6px_6px_0_#ff5c8a]">
                        <b>To Do</b>
                        <p className="mt-2 text-sm">Design the landing page</p>
                    </div>
                    <div className="w-44 bg-cream rounded-xl p-4 rotate-2 mt-5 shadow-[6px_6px_0_#c6ff3d]">
                        <b>In Progress</b>
                        <p className="mt-2 text-sm">Wire up the API</p>
                    </div>
                    <div className="w-44 bg-pink rounded-xl p-4 -rotate-2 shadow-[6px_6px_0_#f4f1e8]">
                        <b>Done</b>
                        <p className="mt-2 text-sm line-through">Set up auth</p>
                    </div>
                </div>
            </div>

            {/* right panel:main login form*/}
            <div className="flex-1 flex items-center justify-center p-6">
                <form onSubmit={handleSubmit} className="w-full max-w-sm">
                    <h2 className="text-4xl font-bold tracking-tight mb-2">Welcome back</h2>
                    <p className="text-muted mb-8">Log in to pick up where you left off.</p>

                    <label htmlFor="email" className="block font-bold text-sm mb-2">Email</label>
                    <br />
                    <input 
                    type="email" 
                    name='email' 
                    id='email' 
                    placeholder='John@gmail.com' 
                    value={email}
                    onChange={(e)=>setEmail(e.target.value)}
                    className="w-full border-2 border-ink rounded-lg p-4 bg-white mb-5 focus:outline-none focus:ring-4 focus:ring-lime"
                    required/>
                    <br />
                    <label htmlFor="password">Password</label>
                    <input 
                    type="password" 
                    name='password' 
                    id='password' 
                    value={password}
                    className="w-full border-2 border-ink rounded-lg p-4 bg-white mb-7 focus:outline-none focus:ring-4 focus:ring-lime"
                    onChange={(e)=>setPassword(e.target.value)}
                    required/>
                    <br />

                    {error && <p className="mb-4 border-2 border-ink bg-pink rounded-lg px-4 py-2 font-medium">{error}</p>}

                    <button type='submit'
                    className="w-full bg-lime border-2 border-ink rounded-lg p-4 font-bold text-lg shadow-[5px_5px_0_#0e0e10] cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#0e0e10] transition disabled:opacity-60 disabled:cursor-not-allowed"
                     disabled={submitting}>
                        {submitting?"Logging in...":"Login"}
                    </button>

                    <p className="mt-7 text-muted">
                        New here? <Link to="/register"
                        className="font-bold text-ink underline"
                        >Create an account</Link>
                    </p>
                </form>
            </div>
        </div>
            
    
    )
}

export default Login
