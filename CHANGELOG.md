
# Changelog

All notable changes to ZomraWise will be documented in this file.

## [Unreleased]

### M01 - School Configuration

#### Added

- School, academic year and school settings models.
- Shift, working day and teaching period models.
- School configuration REST API endpoints.
- Session authentication API.
- Frontend API client and authentication services.
- Login page and protected routes.
- School registration and editing interface.
- Academic year management interface.
- Teacher workload configuration interface.
- School shift management interface.
- Automatic teaching schedule generation interface.
- Weekly teaching schedule visualization.
- Superuser-only school configuration permissions.
- Automated backend and frontend tests.

#### Changed

- Private school workload defaults to 0-36 periods.
- Public school workload defaults to 24-30 periods.
- Teacher workload optimization tests updated
  to reflect the corrected workload rules.

#### Fixed

- Invalid TypeScript role query options.
- Schedule stylesheet whitespace.
- Teacher workload validation rules.

#### Verified

- 122 backend tests passed.
- 73 frontend tests passed.
- 195 total automated tests passed.
- Successful frontend production build.
- Zero frontend lint warnings and errors.
- No pending database migrations.
- Successful manual teaching schedule generation.


### Added

- Initial project architecture
- Django 5.2 LTS backend
- PostgreSQL database integration
- Environment-based security configuration
- Custom user model and role definitions
- Django administration panel
- Google OR-Tools CP-SAT optimization engine
- React and TypeScript frontend
- Responsive application layout
- Dari language and RTL support
- Dashboard and sidebar navigation
- Initial module placeholder pages
- Backend automated testing configuration
- Frontend automated testing configuration
- Project documentation

### Fixed

- TypeScript errors in frontend navigation tests

### Verified

- 12 backend tests passed
- 8 frontend tests passed
- Successful frontend production build
- Zero frontend lint warnings and errors
- Zero reported npm security vulnerabilities
- PostgreSQL database connectivity
- OR-Tools optimization functionality
