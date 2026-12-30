import { Component } from "react";
import { SetupError } from "./SetupError";
import { CRASH_CODE } from "@/lib/errors";

export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <SetupError error={{ code: CRASH_CODE, message: "Something went wrong while opening this screen." }} />;
  }
}
