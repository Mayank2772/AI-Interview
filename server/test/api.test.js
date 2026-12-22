import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/usermodel.js";
import Interview from "../models/interview.model.js";
import axios from "axios";
import { generateKeyPair, exportJWK, SignJWT } from "jose";

process.env.NODE_ENV = "test";
process.env.VERCEL = "1";
process.env.JWT_SECRET = "local-test-only";
process.env.MONGODB_URL = "";
process.env.REDIS_URL = "";
process.env.RAZORPAY_KEY_ID = "";
process.env.RAZORPAY_KEY_SECRET = "";
const { default: app } = await import("../index.js");

test("API startup, authentication and protected routes", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/api";
  const call = (path, body, cookie = "") => fetch(url + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  assert.equal((await call("/health")).status, 200);
  assert.equal((await call("/user/current-user")).status, 401);
  assert.equal((await call("/auth/login", {})).status, 503);
  process.env.MONGODB_URL = "mongodb://localhost/test";
  t.mock.method(mongoose, "connect", async () => mongoose);
  const credentials = { email: "test@example.com", password: "test-password" };
  const user = new User({ name: "Test", email: credentials.email });
  t.mock.method(User, "findOne", async () => user);
  t.mock.method(User, "findById", async () => user);
  assert.equal((await call("/auth/google", { idToken: "invalid" })).status, 401);
  await t.test("Google login verifies signed Firebase claims and issues a session", async (t) => {
    const { publicKey, privateKey } = await generateKeyPair("RS256");
    const key = { ...await exportJWK(publicKey), kid: "fixture", alg: "RS256" };
    const request = globalThis.fetch;
    let offline = true;
    t.mock.method(globalThis, "fetch", async (url, options) => {
      if (String(url).startsWith("https://www.googleapis.com/")) {
        if (offline) throw new TypeError("Offline");
        return Response.json({ keys: [key] });
      }
      return request(url, options);
    });
    const loginGoogle = async (changes = {}) => {
      const now = Math.floor(Date.now() / 1000);
      const idToken = await new SignJWT({
        sub: "test-user", email: user.email, email_verified: true,
        firebase: { sign_in_provider: "google.com" }, auth_time: now,
        aud: "interview-2cb6c", iss: "https://securetoken.google.com/interview-2cb6c",
        iat: now, exp: now + 3600, ...changes,
      }).setProtectedHeader({ alg: "RS256", kid: "fixture" }).sign(privateKey);
      return call("/auth/google", { idToken });
    };
    assert.equal((await loginGoogle()).status, 503);
    offline = false;
    const response = await loginGoogle();
    assert.equal(response.status, 200);
    assert.match(response.headers.get("set-cookie"), /HttpOnly; Secure/);
    for (const claims of [{ exp: 1 }, { aud: "other" }, { email_verified: false }, { firebase: {} }]) {
      assert.equal((await loginGoogle(claims)).status, 401);
    }
  });
  assert.match((await (await call("/auth/login", credentials)).json()).message, /Google/);
  user.password = await bcrypt.hash(credentials.password, 4);
  assert.equal((await call("/auth/login", { ...credentials, password: "wrong" })).status, 400);
  const login = await call("/auth/login", credentials);
  assert.equal(login.status, 200);
  assert.equal("password" in await login.json(), false);
  const header = login.headers.get("set-cookie");
  assert.match(header, /HttpOnly; Secure; SameSite=Strict/);
  const cookie = header.split(";")[0];
  assert.equal((await call("/user/current-user", undefined, cookie)).status, 200);
  assert.equal((await call("/user/current-user", undefined, "token=invalid")).status, 401);
  assert.equal((await call("/interview/resume", {}, cookie)).status, 400);
  await t.test("analyze text extracted in the browser", async (t) => {
    t.mock.method(axios, "post", async (_url, { messages }) => {
      assert.equal(messages[1].content, "Example Developer React and Node");
      return { data: { choices: [{ message: { content: '{"role":"Developer","skills":["React"]}' } }] } };
    });
    const response = await call("/interview/resume", { resumeText: "Example Developer\nReact and Node" }, cookie);
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.role, "Developer");
    assert.deepEqual(result.skills, ["React"]);
    assert.equal(result.resumeText, "Example Developer React and Node");
    assert.equal((await call("/interview/resume", { resumeText: " " }, cookie)).status, 400);
  });
  assert.equal((await call("/interview/generate-questions", {}, cookie)).status, 400);
  assert.equal((await call("/payment/order", { planId: "Basic" }, cookie)).status, 503);
  await t.test("generate, answer, finish and reopen a report", async (t) => {
    const outputs = [
      "One?\nTwo?\nThree?\nFour?\nFive?",
      JSON.stringify({ finalScore: 8, feedback: "Good", correctness: 8, communication: 8, confidence: 8 }),
      JSON.stringify(Array(5).fill("Example answer")),
    ];
    t.mock.method(axios, "post", async () => ({
      data: { choices: [{ message: { content: outputs.shift() } }] },
    }));
    let interview;
    t.mock.method(user, "save", async () => user);
    t.mock.method(Interview, "create", async data => {
      interview = new Interview(data);
      await interview.validate();
      t.mock.method(interview, "save", async () => interview);
      return interview;
    });
    t.mock.method(Interview, "findOne", async query =>
      query.userId === user.id && query._id === interview.id ? interview : null);
    const request = async (path, body) => {
      const response = await call("/interview/" + path, body, cookie);
      const data = await response.json();
      assert.equal(response.status, 200, data.message);
      return data;
    };
    const { interviewId, questions, creditsLeft } = await request("generate-questions", {
      role: "Developer", experience: "Fresher", mode: "HR",
    });
    assert.equal(creditsLeft, 50);
    assert.equal(questions.length, 5);
    const result = await request("submit-answer", { interviewId, questionIndex: 0, answer: "Example" });
    assert.equal(result.feedback, "Good");
    const finished = await request("finish", { interviewId });
    const report = await request("report/" + interviewId);
    assert.equal(report.finalScore, 1.6);
    assert.equal(report.finalScore, finished.finalScore);
    assert.equal(report.questionWiseScore[0].idealAnswer, "Example answer");
  });
  assert.match((await call("/auth/logout", undefined, cookie)).headers.get("set-cookie"), /Expires=.*1970/);
});
