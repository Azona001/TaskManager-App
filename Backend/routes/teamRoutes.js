const express = require("express");
const router = express.Router();
const {
  createTeam,
  getTeams,
  getTeam,
  addTeamMember,
  removeTeamMember,
  deleteTeam,
} = require("../controllers/teamController");
const { auth } = require("../middleware/auth");

//Apply auth middleware to all routes in this file
router.use(auth);

// /api/teams
router
  .route("/")
  .get(getTeams) // GET /api/teams - get all teams the authenticated user is a member of
  .post(createTeam); // POST /api/teams - create a new team

//api/teams/:id
router
  .route("/:id")
  .get(getTeam) // GET /api/teams/:id - get details of a specific team
  .delete(deleteTeam); // DELETE /api/teams/:id - delete a specific team

router.post("/:id/members", addTeamMember); // POST /api/teams/:id/members - add a member to a team
router.delete("/:id/members/:userId", removeTeamMember); // DELETE /api/teams/:id/members/:userId - remove a member from a team

module.exports = router;
