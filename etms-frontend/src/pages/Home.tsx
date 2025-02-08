import Dashboard from "../components/Dashboard";
import Navbar from "../components/Navbar";

function Home() {
    return (
        <div className="p-12 mx-auto w-full">
            <Navbar />
            <Dashboard />
        </div>
    );
}

export default Home;
