import { useState } from "react"
import { useAuth } from "../context/AuthContext";
import { Link,useNavigate } from "react-router-dom";


const Register = () => {
    const [name,setName]=useState("");
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [submitting,setSubmitting]=useState(false);
    const [error, setError] = useState(null);
    const {register}=useAuth();
    const navigate=useNavigate();

    const handleSubmit=async (e)=>{
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await register(name,email,password);
            navigate("/login");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong ")
        }finally{
            setSubmitting(false);
        }
    }

  const inputClass =
    "w-full border-2 border-ink rounded-lg p-4 bg-white mb-5 focus:outline-none focus:ring-4 focus:ring-lime";
  return (
    <div className="min-h-screen flex bg-cream text-ink">
      {/* Left side: form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="text-4xl font-bold tracking-tight mb-2">Create account</h2>
          <p className="text-muted mb-8">Free forever. Takes ten seconds.</p>

          <label htmlFor="name" className="block font-bold text-sm mb-2">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputClass}
          />

          <label htmlFor="email" className="block font-bold text-sm mb-2">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="john@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />

          <label htmlFor="password" className="block font-bold text-sm mb-2">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            className={`${inputClass} mb-7`}
          />

          {error && (
            <p className="mb-4 border-2 border-ink bg-pink rounded-lg px-4 py-2 font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-pink border-2 border-ink rounded-lg p-4 font-bold text-lg shadow-[5px_5px_0_#0e0e10] cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#0e0e10] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "Creating..." : "Create account"}
          </button>

          <p className="mt-7 text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-ink underline">
              Login
            </Link>
          </p>
        </form>
      </div>

      {/* Right panel: only for big screen*/}
      <div className="hidden lg:flex lg:w-[55%] bg-lime p-16 flex-col justify-between overflow-hidden">
        <div className="flex items-center gap-3 font-bold text-2xl">
          <div className="w-10 h-10 bg-ink text-lime rounded-lg flex items-center justify-center">B</div>
          BoardBuddy
        </div>

        <h1 className="text-7xl font-bold leading-[0.96] tracking-tight">
          Your board.
          <br />
          Your rules.
        </h1>

        <div className="flex flex-col gap-4 max-w-md">
          <div className="bg-cream border-2 border-ink rounded-xl px-5 py-3 shadow-[5px_5px_0_#0e0e10] -rotate-[1.5deg]">
            Make your own columns
          </div>
          <div className="bg-pink border-2 border-ink rounded-xl px-5 py-3 shadow-[5px_5px_0_#0e0e10] rotate-[1.5deg]">
            Tick tasks off as you go
          </div>
          <div className="bg-ink text-cream rounded-xl px-5 py-3 shadow-[5px_5px_0_#f4f1e8] -rotate-1">
            Invite your team soon
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
