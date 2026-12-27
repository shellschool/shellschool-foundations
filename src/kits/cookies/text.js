// The program file that stands on the server. It is only for reading: the site itself is simulated.
export const STARTED = (name) => `#!/usr/bin/env python3
# ${name}: starts the web application. Change settings.py, not this file.
import settings
from ${name} import create_app

create_app(settings).run(host="127.0.0.1")
`;
