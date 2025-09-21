import React, { useEffect, useState } from "react";
import axios from "axios";
import { Api } from "../context/api";
import { Container, Button, Card, Row, Col, Modal, Form, Alert } from "react-bootstrap";

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [blogForm, setBlogForm] = useState({ title: "", content: "" });
  const [message, setMessage] = useState("");

  // Fetch blogs
  const fetchBlog = async () => {
    try {
      const response = await axios.get(`${Api}/api/blogs/`);
      setBlogs(response.data);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  // Check login
  const checkLogin = () => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  };

  useEffect(() => {
    fetchBlog();
    checkLogin();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setBlogForm({ ...blogForm, [e.target.name]: e.target.value });
  };

  // Submit new blog
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) return setMessage("You must be logged in to add a blog.");

      await axios.post(
        `${Api}/api/blogs/create/`,
        blogForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage("Blog added successfully!");
      setBlogForm({ title: "", content: "" });
      setShowModal(false);
      fetchBlog(); // refresh blog list
    } catch (error) {
      setMessage("Failed to add blog: " + (error.response?.data?.detail || ""));
    }
  };

  return (
    <Container className="my-4">
      <Row className="align-items-center mb-4">
        <Col>
          <h2>Blog List</h2>
        </Col>
        <Col className="text-end">
          {isLoggedIn ? (
            <Button onClick={() => setShowModal(true)} variant="primary">
              + Add Blog
            </Button>
          ) : (
            <>
              <Button onClick={() => window.location.href = "/login"} variant="success" className="me-2">
                Login
              </Button>
              <Button onClick={() => window.location.href = "/register"} variant="info">
                Register
              </Button>
            </>
          )}
        </Col>
      </Row>

      {message && <Alert variant="info">{message}</Alert>}

      {blogs.length === 0 ? (
        <p>No blogs available</p>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {blogs.map((blog) => (
            <Col key={blog.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <Card.Title>{blog.title}</Card.Title>
                  <Card.Text>
                    {blog.content.length > 100
                      ? blog.content.substring(0, 100) + "..."
                      : blog.content}
                  </Card.Text>
                </Card.Body>
                <Card.Footer className="text-muted">
                  By {blog.author.username} | {new Date(blog.created_at).toLocaleDateString()}
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Add Blog Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Blog</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={blogForm.title}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="content"
                value={blogForm.content}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Blog
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default BlogList;
