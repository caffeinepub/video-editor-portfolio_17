import Int "mo:core/Int";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

actor {
  type Submission = {
    name : Text;
    email : Text;
    message : Text;
    timestamp : Time.Time;
  };

  module Submission {
    public func compareByTimestamp(submission1 : Submission, submission2 : Submission) : Order.Order {
      Int.compare(submission1.timestamp, submission2.timestamp);
    };
  };

  let submissions = Map.empty<Time.Time, Submission>();

  let adminPrincipal = Principal.fromText("2vxsx-fae");

  public shared ({ caller }) func submitForm(name : Text, email : Text, message : Text) : async () {
    let timestamp = Time.now();
    let submission : Submission = {
      name;
      email;
      message;
      timestamp;
    };
    submissions.add(timestamp, submission);
  };

  public query ({ caller }) func getAllSubmissions() : async [Submission] {
    if (caller != adminPrincipal) {
      Runtime.trap("Unauthorized access. Only admin can view submissions.");
    };
    submissions.values().toArray().sort(Submission.compareByTimestamp);
  };
};
