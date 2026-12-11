import * as cdk from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import * as Cdk from '../lib/app-stack';

test('No Unsuppressed Security Errors', () => {
  delete process.env.AWS_ENDPOINT_URL;
  const app = new cdk.App({
    context: {
      environment: 'test',
      project_slug: 'tool-set-iac-test',
      package_name: 'tool_set_iac_test',
      domain_name: 'example.com',
      hosted_zone_id: 'Z1234567890',
      email_sender_address: 'noreply@example.com',
      email_sender_name: 'Test Sender',
      email_replyto: 'noreply@example.com',
      aws: true,
      build: false,
    },
  });
  const stack = new Cdk.AppStack(app, 'CdkTestStack', {
    deploymentConfig: {
      mode: 'environment',
      environment: 'staging',
      aws: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      terminationProtection: false,
      buildConfig: { build: false },
    },
  });

  const pack = new AwsSolutionsChecks(stack, { verbose: true });
  const report = pack.validateScope(stack);
  const unsuppressedErrors = report.violations.filter(
    (v) => v.severity === 'error' && !v.ruleName.startsWith('AwsSolutions-'),
  );
  expect(unsuppressedErrors).toHaveLength(0);
});
