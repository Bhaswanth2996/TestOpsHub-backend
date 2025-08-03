import React, { useEffect, useState } from "react";
import api from "../services/api";
import "./TestRunList.css";

function TestRunList() {
  const [testRuns, setTestRuns] = useState([]);
  const [newTestRun, setNewTestRun] = useState({ name: "", status: "", duration: "" });
  const [editingTestRun, setEditingTestRun] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch all test runs
  const fetchTestRuns = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/testruns");
      setTestRuns(response.data);
    } catch (err) {
      setError("⚠ Cannot connect to server. Please try again later.");
    }
    setLoading(false);
  };

  // Create a new test run
  const createTestRun = async (e) => {
    e.preventDefault();
    if (!newTestRun.name || !newTestRun.status || !newTestRun.duration) {
      setError("⚠ All fields are required!");
      return;
    }
    setError("");
    try {
      await api.post("/testruns", newTestRun);
      setNewTestRun({ name: "", status: "", duration: "" });
      fetchTestRuns();
      setSuccessMessage("✅ Test run created successfully!");
      setTimeout(() => setSuccessMessage(""), 2000);
    } catch (err) {
      setError("⚠ Failed to create test run.");
    }
  };

  // Delete test run
  const deleteTestRun = async (id) => {
    try {
      await api.delete(`/testruns/${id}`);
      fetchTestRuns();
      setSuccessMessage("✅ Test run deleted successfully!");
      setTimeout(() => setSuccessMessage(""), 2000);
    } catch (err) {
      setError("⚠ Failed to delete test run.");
    }
  };

  // Update test run
  const handleUpdate = async (id) => {
    if (!newTestRun.status || !newTestRun.duration) {
      setError("⚠ Status and Duration are required to update!");
      return;
    }
    try {
      await api.put(`/testruns/${id}`, newTestRun);
      setEditingTestRun(null);
      setNewTestRun({ name: "", status: "", duration: "" });
      fetchTestRuns();
      setSuccessMessage("✅ Test run updated successfully!");
      setTimeout(() => setSuccessMessage(""), 2000);
    } catch (err) {
      setError("⚠ Failed to update test run.");
    }
  };

  useEffect(() => {
    fetchTestRuns();
  }, []);

  return (
    <div className="test-run-container">
      <h2>TestOpsHub - Test Runs</h2>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}
      {loading && <div className="loading">Loading test runs...</div>}

      <form className="test-run-form" onSubmit={createTestRun}>
        <input
          type="text"
          placeholder="Name"
          value={newTestRun.name}
          onChange={(e) => setNewTestRun({ ...newTestRun, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Status"
          value={newTestRun.status}
          onChange={(e) => setNewTestRun({ ...newTestRun, status: e.target.value })}
        />
        <input
          type="text"
          placeholder="Duration"
          value={newTestRun.duration}
          onChange={(e) => setNewTestRun({ ...newTestRun, duration: e.target.value })}
        />
        <button type="submit">Add Test Run</button>
      </form>

      <ul className="test-run-list">
        {testRuns.length === 0 && !loading && <p><i>No test runs found.</i></p>}
        {testRuns.map((testRun) => (
          <li key={testRun._id}>
            {editingTestRun === testRun._id ? (
              <>
                <input
                  type="text"
                  placeholder="Status"
                  value={newTestRun.status}
                  onChange={(e) => setNewTestRun({ ...newTestRun, status: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Duration"
                  value={newTestRun.duration}
                  onChange={(e) => setNewTestRun({ ...newTestRun, duration: e.target.value })}
                />
                <button onClick={() => handleUpdate(testRun._id)}>Save</button>
                <button onClick={() => setEditingTestRun(null)}>Cancel</button>
              </>
            ) : (
              <>
                <strong>{testRun.name}</strong> – {testRun.status} – {testRun.duration}
                <button onClick={() => {
                  setEditingTestRun(testRun._id);
                  setNewTestRun({ name: testRun.name, status: testRun.status, duration: testRun.duration });
                }}>Edit</button>
                <button onClick={() => deleteTestRun(testRun._id)}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TestRunList;
