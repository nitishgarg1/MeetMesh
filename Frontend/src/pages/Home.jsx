import CreateRoom from "../components/CreateRoom";

const Home = () => (
  <div className="flex min-h-screen items-center justify-center bg-base-200">
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body items-center text-center">
        <h1 className="card-title text-2xl">Video meetings</h1>
        <p className="opacity-70">Create a room and share the link.</p>
        <CreateRoom />
      </div>
    </div>
  </div>
);

export default Home;