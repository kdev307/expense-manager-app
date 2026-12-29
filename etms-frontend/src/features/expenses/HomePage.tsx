import Navbar from "../../components/Navbar";
import DashboardPage from "./DashboardPage";

function HomePage() {
    return (
        <div className="p-12 mx-auto w-full">
            <Navbar />
            <DashboardPage />
        </div>
    );
}

export default HomePage;
