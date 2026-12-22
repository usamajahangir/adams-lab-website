import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '8fl7rmhw',
    dataset: 'production',
  },
  // Hosted at https://adams-lab.sanity.studio
  studioHost: 'adams-lab',
})
